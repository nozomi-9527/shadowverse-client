// 客户端本地偏好设置（localStorage 持久化）。
// 目前包含：手牌缩放比例、主页背景图。

const KEY = "sve_client_settings";

export const DEFAULT_SETTINGS = {
  // 手牌缩放：0.7 ~ 1.4，1 为原始大小
  handScale: 1,
  // 主页背景：内置壁纸键名，或 "custom" 表示用户自选图片
  homeBackground: "default",
  // 自定义背景的 dataURL（仅 homeBackground === "custom" 时使用）
  customBackground: null,
};

export function loadSettings() {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return { ...DEFAULT_SETTINGS };
    const parsed = JSON.parse(raw);
    return { ...DEFAULT_SETTINGS, ...parsed };
  } catch {
    return { ...DEFAULT_SETTINGS };
  }
}

export function saveSettings(patch) {
  const next = { ...loadSettings(), ...patch };
  try {
    localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    // 超出配额（自定义背景通常很大）时只保留轻量字段
    const { customBackground, ...light } = next;
    try {
      localStorage.setItem(KEY, JSON.stringify(light));
    } catch {}
  }
  return next;
}

const listeners = new Set();

export function subscribeSettings(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

export function notifySettingsChanged(value) {
  listeners.forEach((fn) => fn(value));
}