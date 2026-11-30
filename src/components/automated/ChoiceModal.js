import React, { useEffect, useRef, useState } from "react";

import {

  Dialog,

  DialogTitle,

  DialogContent,

  DialogActions,

  Button,

  Typography,

  Stack,

  Box,

} from "@mui/material";

import { useDispatch, useSelector } from "react-redux";
import { setCurrentCard } from "../../redux/CardSlice";

import { useEngineSync } from "../hooks/useEngineSync";

import { cardImageSrc } from "../../decks/getCards";

import { getNameByCardNoClient } from "../../engine/cardLookup";
import HideUiButton from "../ui/HideUiButton";



function CardChoiceButton({
  cardNo,
  label,
  onClick,
  selected,
  disabled = false,
  onPreviewStart,
  onPreviewEnd,
}) {

  const name = cardNo ? getNameByCardNoClient(cardNo) || label : label;

  const imgSrc = cardNo ? cardImageSrc(name) : cardImageSrc(label);

  return (

    <Button

      onClick={onClick}

      disabled={disabled}

      onMouseEnter={() => onPreviewStart?.(name)}

      onMouseLeave={() => onPreviewEnd?.(name)}

      sx={{

        flexDirection: "column",

        p: 1,

        minWidth: 130,

        textTransform: "none",

        outline: selected ? "3px solid #f44336" : "none",

        borderRadius: 2,

        opacity: disabled ? 0.45 : 1,

      }}

    >

      {imgSrc ? (

        <Box

          component="img"

          src={imgSrc}

          alt={name}

          title={name}

          sx={{ height: 140, borderRadius: 1, boxShadow: 2, mb: 0.5 }}

        />

      ) : null}

      <Typography variant="caption" sx={{ maxWidth: 120, textAlign: "center" }}>

        {label}

      </Typography>

    </Button>

  );

}



export default function ChoiceModal({ setHovering }) {

  const dispatch = useDispatch();
  const pending = useSelector((s) => s.gameState.pendingChoices);

  const gameMode = useSelector((s) => s.gameState.gameMode);

  const playerSlot = useSelector((s) => s.gameState.playerSlot);

  const hand = useSelector((s) => s.card.hand);

  const handInstanceIds = useSelector((s) => s.card.handInstanceIds);

  const { sendAction } = useEngineSync();

  const [selectedDiscardIds, setSelectedDiscardIds] = useState([]);
  const choicePreviewRef = useRef({ hover: null, pinned: null });

  const syncChoicePreview = () => {
    const name = choicePreviewRef.current.hover ?? choicePreviewRef.current.pinned;
    if (name) {
      dispatch(setCurrentCard(name));
      setHovering?.(true);
    } else {
      setHovering?.(false);
    }
  };

  const handleChoicePreviewStart = (name) => {
    choicePreviewRef.current.hover = name;
    syncChoicePreview();
  };

  const handleChoicePreviewEnd = (name) => {
    if (choicePreviewRef.current.hover === name) choicePreviewRef.current.hover = null;
    syncChoicePreview();
  };

  const choicePreviewProps = {
    onPreviewStart: handleChoicePreviewStart,
    onPreviewEnd: handleChoicePreviewEnd,
  };

  const pendingSelectionKey =
    pending == null
      ? ""
      : `${pending.type}:${pending.count ?? ""}:${pending.player ?? ""}:${
          pending.options?.map((o) => o.instanceId ?? o.index).join("|") ?? ""
        }`;

  useEffect(() => {

    setSelectedDiscardIds([]);
    choicePreviewRef.current = { hover: null, pinned: null };
    setHovering?.(false);

  }, [pendingSelectionKey, setHovering]);

  useEffect(() => {
    if (!pending || !selectedDiscardIds.length) {
      choicePreviewRef.current.pinned = null;
      syncChoicePreview();
      return;
    }
    const lastId = selectedDiscardIds[selectedDiscardIds.length - 1];
    const nameFromCardNo = (cardNo, label) =>
      cardNo ? getNameByCardNoClient(cardNo) || label : label;
    let pinnedName = null;
    if (pending.type === "discard" || pending.type === "discardVariable") {
      const candidates = pending.candidates?.length
        ? pending.candidates
        : hand.map((cardName, i) => ({
            instanceId: handInstanceIds[i],
            label: cardName,
            cardNo: null,
          }));
      const c = candidates.find((x) => x.instanceId === lastId);
      if (c) pinnedName = nameFromCardNo(c.cardNo, c.label);
    } else if (
      pending.type === "selectDeckSummon" ||
      pending.type === "selectCemeterySummon" ||
      pending.type === "wardEngage" ||
      pending.type === "engageFollowersForCost"
    ) {
      const o = pending.options?.find((x) => x.instanceId === lastId);
      if (o) pinnedName = nameFromCardNo(o.cardNo, o.label);
    } else if (pending.type === "chooseMultiple") {
      const o = pending.options?.find((x) => String(x.index) === lastId);
      if (o) pinnedName = nameFromCardNo(o.cardNo, o.label);
    }
    choicePreviewRef.current.pinned = pinnedName;
    syncChoicePreview();
  }, [selectedDiscardIds, pending, hand, handInstanceIds, dispatch, setHovering]);

  if (gameMode !== "automated" || !pending) return null;

  if (pending.player != null && playerSlot != null && pending.player !== playerSlot) {

    return null;

  }



  const handleMulligan = (redraw) => {

    sendAction({ type: "MULLIGAN", redraw });

  };



  const targetCandidates =

    pending.type === "selectTarget"

      ? pending.candidates.map((c) =>

          typeof c === "string" ? { instanceId: c, label: c } : c,

        )

      : [];



  const zoneOptions =

    pending.type === "selectZoneCard"

      ? pending.options

      : pending.type === "selectDeckCard"

        ? pending.options

        : pending.type === "searchDeckTop"

          ? pending.options

          : [];



  const discardCandidates =

    pending.type === "discard" || pending.type === "discardVariable"

      ? pending.candidates?.length

        ? pending.candidates

        : hand.map((name, i) => ({

            instanceId: handInstanceIds[i],

            label: name,

            cardNo: null,

          }))

      : [];



  const toggleDiscard = (instanceId) => {

    if (!instanceId) return;

    setSelectedDiscardIds((prev) => {

      if (prev.includes(instanceId)) {

        return prev.filter((id) => id !== instanceId);

      }

      if (pending.type === "selectDeckSummon" || pending.type === "selectCemeterySummon") {
        const option = pending.options.find((o) => o.instanceId === instanceId);
        if (!option || option.eligible === false) return prev;
        if (prev.includes(instanceId)) {
          return prev.filter((id) => id !== instanceId);
        }
        const currentCost = prev.reduce((sum, id) => {
          const o = pending.options.find((x) => x.instanceId === id);
          return sum + (o?.cost ?? 0);
        }, 0);
        if (currentCost + option.cost > pending.maxTotalCost) return prev;
        if (pending.count === 1) {
          return [instanceId];
        }
        if (prev.length >= pending.count) return prev;
        return [...prev, instanceId];
      }

      if (pending.type === "discardVariable") {
        if (prev.includes(instanceId)) {
          return prev.filter((id) => id !== instanceId);
        }
        const max = pending.max ?? discardCandidates.length;
        if (prev.length >= max) return prev;
        return [...prev, instanceId];
      }

      if (pending.type === "wardEngage" || pending.type === "engageFollowersForCost") {
        if (prev.includes(instanceId)) {
          return prev.filter((id) => id !== instanceId);
        }
        return [...prev, instanceId];
      }

      if (pending.count > 0 && prev.length >= pending.count) return prev;

      return [...prev, instanceId];

    });

  };

  const selectedDeckSummonCost =
    pending?.type === "selectDeckSummon"
      ? selectedDiscardIds.reduce((sum, id) => {
          const o = pending.options.find((x) => x.instanceId === id);
          return sum + (o?.cost ?? 0);
        }, 0)
      : 0;

  const selectedCemeterySummonCost =
    pending?.type === "selectCemeterySummon"
      ? selectedDiscardIds.reduce((sum, id) => {
          const o = pending.options.find((x) => x.instanceId === id);
          return sum + (o?.cost ?? 0);
        }, 0)
      : 0;

  const selectedEngageCost =
    pending?.type === "engageFollowersForCost"
      ? selectedDiscardIds.reduce((sum, id) => {
          const o = pending.options.find((x) => x.instanceId === id);
          return sum + (o?.cost ?? 0);
        }, 0)
      : 0;



  const confirmDiscard = () => {

    sendAction({

      type: "CHOICE_RESPONSE",

      payload: { instanceIds: selectedDiscardIds },

    });

  };

  return (

    <Dialog open maxWidth="md" fullWidth sx={{ zIndex: 1400 }}>

      <DialogTitle
        sx={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          pr: 1,
        }}
      >
        需要做出选择
        <HideUiButton sx={{ backgroundColor: "transparent", color: "inherit" }} />
      </DialogTitle>

      <DialogContent sx={{ maxHeight: "70vh", overflowY: "auto" }}>

        {pending.sourceLabel && (
          <Typography variant="subtitle1" sx={{ mb: 0.5, fontWeight: 600 }}>
            {pending.sourceLabel}
          </Typography>
        )}

        {pending.reasonLabel && (
          <Typography variant="body2" color="text.secondary" sx={{ mb: 1.5 }}>
            {pending.reasonLabel}
          </Typography>
        )}

        {pending.type === "mulligan" && (

          <>

            <Typography sx={{ mb: 2 }}>

              保留起手手牌还是重抽4张？（仅限一次）

            </Typography>

            <Stack direction="row" spacing={1} sx={{ flexWrap: "wrap", justifyContent: "center" }}>

              {hand.map((name, i) => (

                <Box

                  key={`${name}-${i}`}

                  component="img"

                  src={cardImageSrc(name)}

                  alt={name}

                  title={name}

                  sx={{ height: 160, borderRadius: 1, boxShadow: 2 }}

                />

              ))}

            </Stack>

          </>

        )}

        {pending.type === "selectTrigger" && (

          <Typography>选择先结算哪个能力：</Typography>

        )}

        {pending.type === "selectTarget" && (

          <Typography sx={{ mb: 1 }}>选择一个目标：</Typography>

        )}

        {(pending.type === "selectZoneCard" || pending.type === "selectDeckCard") && (

          <Typography sx={{ mb: 1 }}>选择一张卡：</Typography>

        )}

        {pending.type === "searchDeckTop" && (

          <Typography sx={{ mb: 1 }}>

            选择一张匹配的卡，加入你的 {pending.to}。

          </Typography>

        )}

        {pending.type === "selectZoneCards" && (

          <Typography sx={{ mb: 1 }}>

            选择 {pending.count} 张卡以

            {pending.action === "banish"
              ? "消失"
              : pending.action === "bury"
                ? "埋入"
                : "弃置"}

            （{selectedDiscardIds.length}/

            {pending.count}）。

          </Typography>

        )}

        {pending.type === "discard" && (

          <>

            <Typography sx={{ mb: 1 }}>

              选择 {pending.count} 张卡弃置（

              {selectedDiscardIds.length}/{pending.count}）。

            </Typography>

            <Stack

              direction="row"

              spacing={1}

              sx={{ flexWrap: "wrap", justifyContent: "center", mt: 1 }}

            >

              {discardCandidates.map((c) => (

                <CardChoiceButton {...choicePreviewProps}

                  key={c.instanceId}

                  cardNo={c.cardNo}

                  label={c.label}

                  selected={selectedDiscardIds.includes(c.instanceId)}

                  onClick={() => toggleDiscard(c.instanceId)}

                />

              ))}

            </Stack>

          </>

        )}

        {pending.type === "discardVariable" && (

          <>

            <Typography sx={{ mb: 1 }}>

              弃置手中任意数量的卡牌，然后抽相同数量外加{" "}

              {pending.drawBonus} 张。（已选 {selectedDiscardIds.length} 张 → 抽{" "}

              {selectedDiscardIds.length + pending.drawBonus} 张）

            </Typography>

            <Stack

              direction="row"

              spacing={1}

              sx={{ flexWrap: "wrap", justifyContent: "center", mt: 1 }}

            >

              {discardCandidates.map((c) => (

                <CardChoiceButton {...choicePreviewProps}

                  key={c.instanceId}

                  cardNo={c.cardNo}

                  label={c.label}

                  selected={selectedDiscardIds.includes(c.instanceId)}

                  onClick={() => toggleDiscard(c.instanceId)}

                />

              ))}

            </Stack>

          </>

        )}

        {pending.type === "wardEngage" && (

          <Typography sx={{ mb: 1 }}>

            横置具有守卫的从者（可选）。被横置的从者会以横向放置。

          </Typography>

        )}

        {pending.type === "engageFollowersForCost" && (

          <Typography sx={{ mb: 1 }}>

            横置总费用为 {selectedEngageCost}/{pending.minTotalCost} 或以上的从者。

            被横置的从者会以横向放置。

          </Typography>

        )}

        {pending.type === "choose" && (

          <Typography>选择一个选项：</Typography>

        )}

        {pending.type === "chooseMultiple" && (

          <Typography>

            最多选择 {pending.max} 个选项（

            {selectedDiscardIds.length}/{pending.max}）。按希望结算的顺序点击选项。

          </Typography>

        )}

        {pending.type === "putHandOnDeck" && pending.phase === "selectCard" && (

          <Typography sx={{ mb: 1 }}>选择一张放到牌堆上的卡：</Typography>

        )}

        {pending.type === "putHandOnDeck" && pending.phase === "selectPosition" && (

          <Typography sx={{ mb: 1 }}>将选中的卡放到牌堆顶或牌堆底：</Typography>

        )}

        {pending.type === "selectCemeterySummon" && (

          <Typography sx={{ mb: 1 }}>

            最多选择 {pending.count} 名已离场的从者进行召唤（总费用{" "}

            {selectedCemeterySummonCost}/{pending.maxTotalCost} 或以下；{" "}

            已选 {selectedDiscardIds.length}/{pending.count}）。

          </Typography>

        )}

        {pending.type === "selectDeckSummon" && (

          <Typography sx={{ mb: 1 }}>

            选择要召唤的 Machina 从者（总费用 {selectedDeckSummonCost}/

            {pending.maxTotalCost} 或以下）。未选中的卡将放到牌堆底。

          </Typography>

        )}



        {pending.type === "selectTarget" && (

          <Stack direction="row" spacing={1} sx={{ flexWrap: "wrap", justifyContent: "center", mt: 1 }}>

            {targetCandidates.map((c) => (

              <CardChoiceButton {...choicePreviewProps}

                key={c.instanceId}

                cardNo={c.cardNo}

                label={c.label}

                onClick={() =>

                  sendAction({ type: "CHOICE_RESPONSE", payload: { targetId: c.instanceId } })

                }

              />

            ))}

          </Stack>

        )}



        {(pending.type === "selectZoneCard" || pending.type === "selectDeckCard") && (

          <Stack direction="row" spacing={1} sx={{ flexWrap: "wrap", justifyContent: "center", mt: 1 }}>

            {zoneOptions.map((o) => (

              <CardChoiceButton {...choicePreviewProps}

                key={o.instanceId}

                cardNo={o.cardNo}

                label={o.label}

                onClick={() => {

                  sendAction({ type: "CHOICE_RESPONSE", payload: { instanceId: o.instanceId } });

                }}

              />

            ))}

          </Stack>

        )}

        {pending.type === "searchDeckTop" && (

          <>

            {zoneOptions.some((o) => o.eligible !== false) && (

              <>

                <Typography variant="subtitle2" sx={{ mt: 1, mb: 0.5 }}>

                  可选卡牌

                </Typography>

                <Stack direction="row" spacing={1} sx={{ flexWrap: "wrap", justifyContent: "center" }}>

                  {zoneOptions

                    .filter((o) => o.eligible !== false)

                    .map((o) => (

                      <CardChoiceButton {...choicePreviewProps}

                        key={o.instanceId}

                        cardNo={o.cardNo}

                        label={o.label}

                        onClick={() => {

                          sendAction({ type: "CHOICE_RESPONSE", payload: { instanceId: o.instanceId } });

                        }}

                      />

                    ))}

                </Stack>

              </>

            )}

            {zoneOptions.some((o) => o.eligible === false) && (

              <>

                <Typography variant="subtitle2" sx={{ mt: 2, mb: 0.5, color: "text.secondary" }}>

                  其他卡牌（无法选择）

                </Typography>

                <Stack direction="row" spacing={1} sx={{ flexWrap: "wrap", justifyContent: "center" }}>

                  {zoneOptions

                    .filter((o) => o.eligible === false)

                    .map((o) => (

                      <CardChoiceButton {...choicePreviewProps}

                        key={o.instanceId}

                        cardNo={o.cardNo}

                        label={o.label}

                        disabled

                        onClick={() => {}}

                      />

                    ))}

                </Stack>

              </>

            )}

          </>

        )}

        {pending.type === "selectZoneCards" && (

          <Stack direction="row" spacing={1} sx={{ flexWrap: "wrap", justifyContent: "center", mt: 1 }}>

            {pending.options.map((c) => (

              <CardChoiceButton {...choicePreviewProps}

                key={c.instanceId}

                cardNo={c.cardNo}

                label={c.label}

                selected={selectedDiscardIds.includes(c.instanceId)}

                onClick={() => toggleDiscard(c.instanceId)}

              />

            ))}

          </Stack>

        )}

        {pending.type === "putHandOnDeck" && pending.phase === "selectCard" && (

          <Stack direction="row" spacing={1} sx={{ flexWrap: "wrap", justifyContent: "center", mt: 1 }}>

            {pending.options.map((o) => (

              <CardChoiceButton {...choicePreviewProps}

                key={o.instanceId}

                cardNo={o.cardNo}

                label={o.label}

                onClick={() =>

                  sendAction({ type: "CHOICE_RESPONSE", payload: { instanceId: o.instanceId } })

                }

              />

            ))}

          </Stack>

        )}

        {(pending.type === "selectCemeterySummon" ||
          pending.type === "chooseMultiple" ||
          pending.type === "selectDeckSummon") && (

          <Stack direction="row" spacing={1} sx={{ flexWrap: "wrap", justifyContent: "center", mt: 1 }}>

            {pending.options
              .filter(
                (o) =>
                  (pending.type !== "selectDeckSummon" && pending.type !== "selectCemeterySummon") ||
                  o.eligible !== false,
              )
              .map((o) => {

              const key = pending.type === "chooseMultiple" ? o.index : o.instanceId;

              const selected =

                pending.type === "chooseMultiple"

                  ? selectedDiscardIds.includes(String(o.index))

                  : selectedDiscardIds.includes(o.instanceId);

              const summonCost =
                pending.type === "selectDeckSummon"
                  ? selectedDeckSummonCost
                  : pending.type === "selectCemeterySummon"
                    ? selectedCemeterySummonCost
                    : 0;

              const summonDisabled =
                (pending.type === "selectDeckSummon" || pending.type === "selectCemeterySummon") &&
                !selected &&
                summonCost + (o.cost ?? 0) > pending.maxTotalCost;

              return (

                <CardChoiceButton {...choicePreviewProps}

                  key={key}

                  cardNo={o.cardNo}

                  label={
                    pending.type === "chooseMultiple"
                      ? selectedDiscardIds.includes(String(o.index))
                        ? `${selectedDiscardIds.indexOf(String(o.index)) + 1}. ${o.label}`
                        : o.label
                      : `${o.label} (${o.cost} PP)`
                  }

                  selected={selected}

                  disabled={summonDisabled}

                  onClick={() => {

                    if (pending.type === "chooseMultiple") {

                      setSelectedDiscardIds((prev) => {

                        const id = String(o.index);

                        if (prev.includes(id)) return prev.filter((x) => x !== id);

                        if (prev.length >= pending.max) return prev;

                        return [...prev, id];

                      });

                    } else {

                      toggleDiscard(o.instanceId);

                    }

                  }}

                />

              );

            })}

          </Stack>

        )}

        {pending.type === "selectCemeterySummon" &&
          pending.options.some((o) => o.eligible === false) && (

          <>

            <Typography variant="subtitle2" sx={{ mt: 2, mb: 0.5, color: "text.secondary" }}>

              其他卡牌（无法召唤）

            </Typography>

            <Stack direction="row" spacing={1} sx={{ flexWrap: "wrap", justifyContent: "center" }}>

              {pending.options

                .filter((o) => o.eligible === false)

                .map((o) => (

                  <CardChoiceButton {...choicePreviewProps}

                    key={o.instanceId}

                    cardNo={o.cardNo}

                    label={`${o.label} (${o.cost} PP)`}

                    disabled

                    onClick={() => {}}

                  />

                ))}

            </Stack>

          </>

        )}

        {pending.type === "selectDeckSummon" &&
          pending.options.some((o) => o.eligible === false) && (

          <>

            <Typography variant="subtitle2" sx={{ mt: 2, mb: 0.5, color: "text.secondary" }}>

              其他卡牌（无法召唤）

            </Typography>

            <Stack direction="row" spacing={1} sx={{ flexWrap: "wrap", justifyContent: "center" }}>

              {pending.options

                .filter((o) => o.eligible === false)

                .map((o) => (

                  <CardChoiceButton {...choicePreviewProps}

                    key={o.instanceId}

                    cardNo={o.cardNo}

                    label={`${o.label} (${o.cost} PP)`}

                    disabled

                    onClick={() => {}}

                  />

                ))}

            </Stack>

          </>

        )}



        {pending.type === "wardEngage" && (

          <Stack direction="row" spacing={1} sx={{ flexWrap: "wrap", justifyContent: "center", mt: 1 }}>

            {pending.candidates.map((c) => (

              <CardChoiceButton {...choicePreviewProps}

                key={c.instanceId}

                cardNo={c.cardNo}

                label={`横置 ${c.label}`}

                selected={selectedDiscardIds.includes(c.instanceId)}

                onClick={() => toggleDiscard(c.instanceId)}

              />

            ))}

          </Stack>

        )}

        {pending.type === "engageFollowersForCost" && (

          <Stack direction="row" spacing={1} sx={{ flexWrap: "wrap", justifyContent: "center", mt: 1 }}>

            {pending.options.map((o) => (

              <CardChoiceButton {...choicePreviewProps}

                key={o.instanceId}

                cardNo={o.cardNo}

                label={`${o.label} (${o.cost} PP)`}

                selected={selectedDiscardIds.includes(o.instanceId)}

                onClick={() => toggleDiscard(o.instanceId)}

              />

            ))}

          </Stack>

        )}

      </DialogContent>

      <DialogActions sx={{ flexWrap: "wrap", gap: 1 }}>

        {pending.type === "mulligan" && (

          <>

            <Button onClick={() => handleMulligan(false)}>保留</Button>

            <Button onClick={() => handleMulligan(true)} variant="contained">

              重抽

            </Button>

          </>

        )}

        {pending.type === "discard" && (

          <Button

            variant="contained"

            color="error"

            disabled={selectedDiscardIds.length !== pending.count}

            onClick={confirmDiscard}

          >

            弃置所选卡牌

          </Button>

        )}

        {pending.type === "discardVariable" && (

          <Button variant="contained" color="error" onClick={confirmDiscard}>

            确认弃置（{selectedDiscardIds.length} → 抽{" "}

            {selectedDiscardIds.length + pending.drawBonus} 张）

          </Button>

        )}

        {pending.type === "selectZoneCards" && (

          <Button

            variant="contained"

            disabled={selectedDiscardIds.length !== pending.count}

            onClick={() =>

              sendAction({

                type: "CHOICE_RESPONSE",

                payload: { instanceIds: selectedDiscardIds },

              })

            }

          >

            确认

          </Button>

        )}

        {pending.type === "selectTrigger" &&

          pending.options.map((o) => (

            <Button

              key={o.triggerId}

              onClick={() =>

                sendAction({ type: "CHOICE_RESPONSE", payload: { triggerId: o.triggerId } })

              }

            >

              {o.label}

            </Button>

          ))}

        {(pending.type === "selectZoneCard" ||

          pending.type === "selectDeckCard" ||

          pending.type === "searchDeckTop") &&

          pending.optional && (

            <Button

              onClick={() => sendAction({ type: "CHOICE_RESPONSE", payload: { skip: true } })}

            >

              跳过

            </Button>

          )}

        {pending.type === "wardEngage" && (

          <>

            <Button

              onClick={() => sendAction({ type: "CHOICE_RESPONSE", payload: { instanceIds: [] } })}

            >

              跳过

            </Button>

            <Button

              variant="contained"

              disabled={selectedDiscardIds.length === 0}

              onClick={() =>

                sendAction({

                  type: "CHOICE_RESPONSE",

                  payload: { instanceIds: selectedDiscardIds },

                })

              }

            >

              横置所选

            </Button>

          </>

        )}

        {pending.type === "engageFollowersForCost" && (

          <Button

            variant="contained"

            disabled={selectedEngageCost < pending.minTotalCost}

            onClick={() =>

              sendAction({

                type: "CHOICE_RESPONSE",

                payload: { instanceIds: selectedDiscardIds },

              })

            }

          >

            横置所选（{selectedEngageCost} PP）

          </Button>

        )}

        {pending.type === "choose" &&

          pending.options.map((o) => (

            <Button

              key={o.index}

              onClick={() =>

                sendAction({ type: "CHOICE_RESPONSE", payload: { optionIndex: o.index } })

              }

            >

              {o.label}

            </Button>

          ))}

        {pending.type === "chooseMultiple" && (

          <Button

            variant="contained"

            disabled={selectedDiscardIds.length < pending.min}

            onClick={() =>

              sendAction({

                type: "CHOICE_RESPONSE",

                payload: {

                  optionIndices: selectedDiscardIds.map((id) => Number(id)),

                },

              })

            }

          >

            确认选择

          </Button>

        )}

        {pending.type === "selectCemeterySummon" && (

          <>

            <Button

              variant="contained"

              onClick={() =>

                sendAction({

                  type: "CHOICE_RESPONSE",

                  payload: { instanceIds: selectedDiscardIds },

                })

              }

            >

              召唤所选

            </Button>

            <Button

              onClick={() => sendAction({ type: "CHOICE_RESPONSE", payload: { instanceIds: [] } })}

            >

              跳过

            </Button>

          </>

        )}

        {pending.type === "selectDeckSummon" && (

          <>

            <Button

              variant="contained"

              onClick={() =>

                sendAction({

                  type: "CHOICE_RESPONSE",

                  payload: { instanceIds: selectedDiscardIds },

                })

              }

            >

              召唤所选

            </Button>

            <Button

              onClick={() => sendAction({ type: "CHOICE_RESPONSE", payload: { instanceIds: [] } })}

            >

              不召唤

            </Button>

          </>

        )}

        {pending.type === "putHandOnDeck" && pending.phase === "selectPosition" && (

          <>

            <Button

              onClick={() => sendAction({ type: "CHOICE_RESPONSE", payload: { position: "top" } })}

            >

              牌堆顶

            </Button>

            <Button

              onClick={() => sendAction({ type: "CHOICE_RESPONSE", payload: { position: "bottom" } })}

            >

              牌堆底

            </Button>

          </>

        )}

      </DialogActions>

    </Dialog>

  );

}

