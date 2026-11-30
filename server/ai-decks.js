// 单人练习时 AI 使用的预设卡组（卡号格式，与 deckToEnginePayload 一致）。
//
// 重要：只使用「引擎已实现规则」的卡（当前引擎数据覆盖 BP01–BP17）。
// BP18 及以后的新卡包没有引擎定义，会被当作 2/2 白板随从且无效果——
// 因此 AI 卡组只用 BP01–BP17，保证属性显示与卡牌效果都正常。
// 本卡组全部取自 BP01–BP17 的 Swordcraft，且前端 card-stats 中均有属性。

const SWORD_BP17 = {
  mainDeck: [
    // Leod, Moonlit Executioner ×3 (1费 1/2)
    "BP17-022EN", "BP17-022EN", "BP17-022EN",
    // Naht's Henchman ×3 (1费 2/2)
    "BP11-P07EN", "BP11-P07EN", "BP11-P07EN",
    // Erika, Loyal Swordsavant ×3 (2费 1/1)
    "BP17-019EN", "BP17-019EN", "BP17-019EN",
    // Bladerights Lieutenant ×3 (2费 1/1)
    "BP17-029EN", "BP17-029EN", "BP17-029EN",
    // Fox Lancer ×3 (2费 2/2)
    "BP17-031EN", "BP17-031EN", "BP17-031EN",
    // Stone Merchant ×3 (2费 2/2)
    "BP17-033EN", "BP17-033EN", "BP17-033EN",
    // Taketsumi, Aconite Paladin ×3 (2费 2/3)
    "BP14-018EN", "BP14-018EN", "BP14-018EN",
    // Front Desk Frog ×3 (2费 2/2)
    "BP14-030EN", "BP14-030EN", "BP14-030EN",
    // Ginne, Bewitching Courtesan ×3 (2费 3/2)
    "BP16-022EN", "BP16-022EN", "BP16-022EN",
    // Leod, the Crescent Blade ×3 (2费 1/3)
    "BP07-022EN", "BP07-022EN", "BP07-022EN",
    // Valse, Champion Deadeye ×3 (2费 2/3)
    "BP07-027EN", "BP07-027EN", "BP07-027EN",
    // Lupine Axeman ×3 (2费 2/3)
    "BP07-030EN", "BP07-030EN", "BP07-030EN",
    // Dauntless Commander ×3 (2费 2/3)
    "BP07-031EN", "BP07-031EN", "BP07-031EN",
    // Valhorean Dealer ×1
    "BP17-027EN",
  ],
  evolveDeck: [
    // Fox Lancer Evolved ×2
    "BP17-032EN", "BP17-032EN",
    // Front Desk Frog Evolved ×2
    "BP14-031EN", "BP14-031EN",
    // Leod, the Crescent Blade Evolved ×2
    "BP07-023EN", "BP07-023EN",
    // Dauntless Commander Evolved ×2
    "BP07-032EN", "BP07-032EN",
    // Valhorean Dealer Evolved ×2
    "BP17-028EN", "BP17-028EN",
  ],
};

// 可直接加入的 AI 卡组池（全部需为引擎已实现的卡）
const PRACTICE_AI_DECKS = [SWORD_BP17];

// 返回一份独立副本，避免多个房间互相修改同一对象
function getPracticeAiDeck() {
  const chosen = PRACTICE_AI_DECKS[Math.floor(Math.random() * PRACTICE_AI_DECKS.length)];
  return {
    mainDeck: [...chosen.mainDeck],
    evolveDeck: [...chosen.evolveDeck],
  };
}

module.exports = { getPracticeAiDeck, SWORD_BP17, PRACTICE_AI_DECKS };
