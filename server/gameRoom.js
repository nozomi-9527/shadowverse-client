const {
  createInitialGameState,
  loadDecks,
  applyAction,
  createPlayerView,
  resetIdCounter,
  detectDeckIdentity,
} = require("sve-engine");

const AI_PLAYER = "__ai__";

// 单人练习：根据引擎的待决选择（pendingChoices）生成 AI 的应答 payload。
// 策略是「选第一个合法项 / 取最小值 / 可选则跳过」，只求能持续推进对局。
function aiChoicePayload(choice) {
  const first = (arr) => (arr && arr.length ? arr[0] : null);
  const takeIds = (arr, n) => (arr || []).slice(0, n).map((o) => o.instanceId);
  switch (choice.type) {
    case "mulligan":
      return { redraw: false };
    case "selectTrigger": {
      const t = first(choice.options);
      return t ? { triggerId: t.triggerId } : null;
    }
    case "selectTarget": {
      const c = first(choice.candidates);
      return c ? { targetId: c.instanceId } : null;
    }
    case "chooseNumber":
      return { value: choice.min ?? 0 };
    case "selectZoneCard":
      if (choice.optional) return { skip: true };
      return first(choice.options) ? { instanceId: first(choice.options).instanceId } : null;
    case "selectEvolveDeckCard":
      if (choice.optional) return { skip: true };
      return first(choice.options) ? { instanceId: first(choice.options).instanceId } : null;
    case "searchDeckTop": {
      if (choice.optional) return { skip: true };
      const ok = (choice.options || []).find((o) => o.eligible !== false);
      return ok ? { instanceId: ok.instanceId } : null;
    }
    case "selectZoneCards": {
      const n = choice.minCount ?? choice.count ?? 1;
      return { instanceIds: takeIds(choice.options, n) };
    }
    case "selectDeckSummon":
    case "selectCemeterySummon": {
      const n = choice.count ?? 1;
      return { instanceIds: takeIds(choice.options, n) };
    }
    case "discard":
    case "discardVariable":
    case "wardEngage": {
      const n = choice.count ?? choice.min ?? 1;
      return { instanceIds: takeIds(choice.candidates, n) };
    }
    case "choose": {
      const o = first(choice.options);
      return o ? { optionIndex: o.index } : null;
    }
    case "chooseMultiple": {
      const n = choice.min ?? 1;
      return { optionIndices: (choice.options || []).slice(0, n).map((o) => o.index) };
    }
    case "putHandOnDeck":
      return first(choice.options)
        ? { instanceId: first(choice.options).instanceId, position: "top" }
        : null;
    case "dealDamageCompare":
    case "dealDamageSplit":
      // 分阶段选择，取第一个候选即可推进
      if (choice.options?.length) return { instanceIds: takeIds(choice.options, 1) };
      if (choice.candidates?.length) return { instanceIds: takeIds(choice.candidates, 1) };
      return null;
    case "engageFollowersForCost":
      return { instanceIds: takeIds(choice.options || choice.candidates, 1) };
    default:
      return null;
  }
}

// 单人练习：把引擎 legalActions 标签转成动作对象。
// 待决选择交给 aiChoicePayload；否则按「出牌 → 解场 → 打脸 → 结束」推进。
function chooseAiAction(view) {
  const actions = view.legalActions || [];
  const has = (tag) => actions.some((a) => a.startsWith(tag));
  const first = (tag) => actions.find((a) => a.startsWith(tag));

  const pending = view.state && view.state.pendingChoices;
  if (pending && pending.player === view.self) {
    const payload = aiChoicePayload(pending);
    return payload ? { type: "CHOICE_RESPONSE", payload } : null;
  }
  if (has("MULLIGAN")) return { type: "MULLIGAN", redraw: [] };
  if (has("PASS_QUICK_WINDOW")) return { type: "PASS_QUICK_WINDOW" };
  if (has("CHOICE_REQUIRED")) return null;

  // 先出牌（可能给随从 buff），再攻击
  if (has("PLAY:")) return { type: "PLAY_CARD", handInstanceId: first("PLAY:").split(":")[1] };
  // 攻击优先解场（打敌方随从），无随从可解再打主战者
  if (has("ATTACK_TARGET")) {
    const [, attackerId, targetId] = first("ATTACK_TARGET").split(":");
    return { type: "ATTACK", attackerId, targetId };
  }
  if (has("ATTACK_LEADER")) {
    return { type: "ATTACK", attackerId: first("ATTACK_LEADER").split(":")[1], targetId: "leader" };
  }
  if (has("END_MAIN")) return { type: "END_MAIN" };
  return null;
}

class GameRoom {
  constructor(roomId, automated = false) {
    this.roomId = roomId;
    this.automated = automated;
    this.players = new Map();
    this.state = null;
    this.seq = 0;
    this.legacySnapshots = {};
  }

  addPlayer(socketId, playerId) {
    if (playerId) {
      for (const [existingSocket, info] of this.players.entries()) {
        if (info.playerId === playerId) {
          this.players.delete(existingSocket);
          this.players.set(socketId, info);
          return info.slot;
        }
      }
    }
    const slot = this.players.size;
    if (slot >= 2) return null;
    this.players.set(socketId, { playerId, slot });
    return slot;
  }

  getSlot(socketId) {
    return this.players.get(socketId)?.slot;
  }

  startAutomatedGame(decks) {
    resetIdCounter();
    const preparedDecks = decks.map((deck) => {
      const identity = detectDeckIdentity([
        ...(deck.mainDeck || []),
        ...(deck.evolveDeck || []),
      ]);
      return {
        ...deck,
        universe: deck.universe ?? identity.universe ?? undefined,
      };
    });
    this.deckIdentities = preparedDecks.map((deck) =>
      detectDeckIdentity([...(deck.mainDeck || []), ...(deck.evolveDeck || [])]),
    );
    let state = createInitialGameState(0);
    state = loadDecks(state, preparedDecks);
    this.state = state;
    this.seq += 1;
    return this.broadcastViews();
  }

  applyPlayerAction(socketId, action) {
    const slot = this.getSlot(socketId);
    if (slot == null || !this.state) {
      return { ok: false, error: "Not in game" };
    }
    const result = applyAction(this.state, slot, action);
    if (!result.ok) {
      return { ok: false, error: result.error, actionId: action.actionId };
    }
    this.state = result.state;
    this.seq += 1;
    return { ok: true, views: this.broadcastViews(), seq: this.seq };
  }

  broadcastViews() {
    if (!this.state) return null;
    const viewFor = (slot) => {
      const view = createPlayerView(this.state, slot);
      const opponent = slot === 0 ? 1 : 0;
      if (this.deckIdentities?.[slot]) {
        view.selfLeader = this.deckIdentities[slot].leader;
      }
      if (this.deckIdentities?.[opponent]) {
        view.opponentLeader = this.deckIdentities[opponent].leader;
      }
      return view;
    };
    return {
      0: viewFor(0),
      1: viewFor(1),
      seq: this.seq,
      phase: this.state.phase,
      winner: this.state.winner,
    };
  }

  getViewFor(socketId) {
    const slot = this.getSlot(socketId);
    if (slot == null || !this.state) return null;
    const views = this.broadcastViews();
    return views[slot];
  }

  // 单人练习：AI 占 slot 1，连续执行动作直到自己回合结束（出牌→攻击→结束）。
  // 返回 { ok, views, seq }（AI 整个回合结束后的状态）或 null（无需/无法行动）。
  takeAiTurn() {
    if (!this.state || this.state.winner) return null;
    this.players.set(AI_PLAYER, { playerId: AI_PLAYER, slot: 1 });
    let lastViews = null;
    let guard = 0;
    // 循环直到 AI 无动作（通常是 END_MAIN 后 activePlayer 变回玩家）或胜负已定
    while (guard++ < 100) {
      if (this.state.winner) break;
      const view = createPlayerView(this.state, 1);
      const action = chooseAiAction(view);
      if (!action) break;
      const result = applyAction(this.state, 1, action);
      if (!result.ok) break;
      this.state = result.state;
      this.seq += 1;
      lastViews = this.broadcastViews();
    }
    return lastViews ? { ok: true, views: lastViews, seq: this.seq } : null;
  }

  isPractice() {
    return this.practice === true;
  }

  storeLegacySnapshot(playerId, snapshot) {
    this.legacySnapshots[playerId] = snapshot;
  }

  getLegacySnapshot(playerId) {
    return this.legacySnapshots[playerId];
  }
}

module.exports = { GameRoom };
