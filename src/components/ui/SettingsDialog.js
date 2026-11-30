// 客户端设置对话框：手牌大小、主页背景。
import React, { useEffect, useRef, useState } from "react";
import Dialog from "@mui/material/Dialog";
import DialogTitle from "@mui/material/DialogTitle";
import DialogContent from "@mui/material/DialogContent";
import DialogActions from "@mui/material/DialogActions";
import Button from "@mui/material/Button";
import Slider from "@mui/material/Slider";
import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import { loadSettings, saveSettings, notifySettingsChanged } from "../../settings/clientSettings";
import { HOME_BACKGROUNDS } from "../../settings/homeBackgrounds";

export default function SettingsDialog({ open, onClose }) {
  const [settings, setSettings] = useState(() => loadSettings());
  const fileRef = useRef(null);

  useEffect(() => {
    if (open) setSettings(loadSettings());
  }, [open]);

  const update = (patch) => {
    const next = { ...settings, ...patch };
    setSettings(next);
    const saved = saveSettings(patch);
    notifySettingsChanged(saved);
  };

  const handlePickFile = () => fileRef.current?.click();

  const handleFile = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      // 控制体积：超 3MB 的图会撑爆 localStorage，这里提示用户
      if (String(reader.result).length > 3_500_000) {
        window.alert("图片过大（建议小于 2MB），压缩后再试。");
        return;
      }
      update({ homeBackground: "custom", customBackground: reader.result });
    };
    reader.readAsDataURL(file);
    e.target.value = "";
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle sx={{ fontWeight: 700 }}>客户端设置</DialogTitle>
      <DialogContent dividers>
        <Typography variant="subtitle2" sx={{ mb: 1, fontWeight: 700 }}>
          手牌大小
        </Typography>
        <Box sx={{ display: "flex", alignItems: "center", gap: 2, mb: 1 }}>
          <Typography variant="caption" color="text.secondary">
            小
          </Typography>
          <Slider
            min={0.7}
            max={1.4}
            step={0.05}
            value={settings.handScale}
            onChange={(_e, v) => update({ handScale: v })}
            valueLabelDisplay="auto"
            valueLabelFormat={(v) => `${Math.round(v * 100)}%`}
            sx={{ flex: 1 }}
          />
          <Typography variant="caption" color="text.secondary">
            大
          </Typography>
        </Box>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
          当前：{Math.round((settings.handScale ?? 1) * 100)}%（对局中立即生效）
        </Typography>

        <Typography variant="subtitle2" sx={{ mb: 1, fontWeight: 700 }}>
          主页角色
        </Typography>
        <Typography variant="caption" color="text.secondary" sx={{ display: "block", mb: 1 }}>
          点选后替换主页右侧的角色立绘；不选则每次打开随机显示。
        </Typography>
        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fill, minmax(96px, 1fr))",
            gap: 1.5,
            mb: 1.5,
          }}
        >
          {/* 恢复随机：清空选择，回到每次打开随机立绘 */}
          <Box
            onClick={() => update({ homeBackground: "default", customBackground: null })}
            sx={{
              cursor: "pointer",
              borderRadius: 1.5,
              border:
                settings.homeBackground === "default"
                  ? "2px solid #f3c44b"
                  : "2px solid rgba(255,255,255,0.15)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              height: 78,
              fontSize: 12,
              color: settings.homeBackground === "default" ? "#f3c44b" : "#cfe3f5",
              bgcolor: settings.homeBackground === "default" ? "rgba(243,196,75,.18)" : "rgba(0,0,0,.35)",
              transition: "transform .12s",
              "&:hover": { transform: "translateY(-2px)" },
            }}
          >
            随机
          </Box>
          {HOME_BACKGROUNDS.map((bg) => {
            const active = settings.homeBackground === bg.key;
            return (
              <Box
                key={bg.key}
                onClick={() => update({ homeBackground: bg.key })}
                sx={{
                  cursor: "pointer",
                  borderRadius: 1.5,
                  overflow: "hidden",
                  border: active ? "2px solid #f3c44b" : "2px solid rgba(255,255,255,0.15)",
                  position: "relative",
                  transition: "transform .12s, border-color .12s",
                  "&:hover": { transform: "translateY(-2px)" },
                }}
              >
                <Box
                  component="img"
                  src={bg.src}
                  alt={bg.label}
                  sx={{ width: "100%", height: 58, objectFit: "cover", display: "block" }}
                />
                <Box
                  sx={{
                    fontSize: 11,
                    textAlign: "center",
                    py: 0.5,
                    bgcolor: active ? "rgba(243,196,75,.22)" : "rgba(0,0,0,.45)",
                    color: active ? "#f3c44b" : "#cfe3f5",
                  }}
                >
                  {bg.label}
                </Box>
              </Box>
            );
          })}
        </Box>

        <Box sx={{ display: "flex", gap: 1, alignItems: "center" }}>
          <Button size="small" variant="outlined" onClick={handlePickFile}>
            从本地选择图片
          </Button>
          {settings.homeBackground === "custom" && (
            <Typography variant="caption" color="success.main">
              已使用自定义图片
            </Typography>
          )}
          <input
            ref={fileRef}
            type="file"
            accept="image/*"
            style={{ display: "none" }}
            onChange={handleFile}
          />
        </Box>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>关闭</Button>
      </DialogActions>
    </Dialog>
  );
}