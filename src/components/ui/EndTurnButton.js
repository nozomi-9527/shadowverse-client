// 左下角的「结束回合」按钮（自动模式）。
// 放在手牌左侧，鼠标不用跑到屏幕左上角。非自动模式或不该结束回合时不渲染。

import React from "react";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Chip from "@mui/material/Chip";
import { useSelector } from "react-redux";
import { useEngineSync } from "../hooks/useEngineSync";

export default function EndTurnButton() {
  const gameMode = useSelector((s) => s.gameState.gameMode);
  const leaderActive = useSelector((s) => s.card.leaderActive);
  const legalActions = useSelector((s) => s.gameState.legalActions);
  const pendingChoices = useSelector((s) => s.gameState.pendingChoices);
  const phase = useSelector((s) => s.gameState.enginePhase);
  const { sendAction } = useEngineSync();

  const canEnd =
    gameMode === "automated" &&
    leaderActive &&
    !pendingChoices &&
    legalActions.includes("END_MAIN");

  // 阶段框与结束回合按钮成组显示：自动模式下始终可见
  if (gameMode !== "automated") return null;

  return (
    <Box
      sx={{
        position: "fixed",
        left: 18,
        bottom: 24,
        zIndex: 1200,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: 1,
      }}
    >
      <Chip
        label={`阶段：${phase || "—"}`}
        color="primary"
        size="small"
        sx={{ fontWeight: 700 }}
      />
      {canEnd && (
        <Button
          variant="contained"
          onClick={() => sendAction({ type: "END_MAIN" })}
          sx={{
            px: 2.5,
            py: 1.4,
            fontSize: "1rem",
            fontWeight: 700,
            whiteSpace: "nowrap",
            borderRadius: "12px",
            boxShadow: "0 6px 18px rgba(0,0,0,0.55)",
            background: "linear-gradient(180deg, #f3c44b 0%, #d9a52f 100%)",
            color: "#1a1d24",
            "&:hover": {
              background: "linear-gradient(180deg, #ffd66b 0%, #e8b53c 100%)",
            },
          }}
        >
          结束回合
        </Button>
      )}
    </Box>
  );
}