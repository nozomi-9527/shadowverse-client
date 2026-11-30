// 卡名/效果的中文显示层。
// cardDataZh.json 键为英文卡名（模拟器全局以英文卡名为 ID），值为 { name, effect }。
// 查找时先按原名精确匹配，失败后剥离后缀（" TOKEN" / " Evolved" / " ADVANCED"）再查。
// 任何查找失败都回退英文，保证功能不受影响。

import cardZh from "./cardDataZh.json";

// 展示名（去掉内部后缀；ADVANCED 是内部标记，TOKEN 是衍生物标记）。
// 进化卡与本体同名，直接复用本体的中文译名。
export const baseName = (name) =>
  (name || "")
    .replace(/ ADVANCED$/, "")
    .replace(/ TOKEN$/, "")
    .replace(/ Evolved$/, "");

const zhCache = new Map();

function lookupZh(name) {
  if (!name) return null;
  if (zhCache.has(name)) return zhCache.get(name);
  let hit = cardZh[name] || cardZh[baseName(name)] || null;
  zhCache.set(name, hit);
  return hit;
}

// 中文卡名，无中文时返回 null
export const cardNameZh = (name) => {
  const hit = lookupZh(name);
  return hit && hit.name ? hit.name : null;
};

// 中文效果文本，无中文时返回 null
export const cardEffectZh = (name) => {
  const hit = lookupZh(name);
  return hit && hit.effect ? hit.effect : null;
};

// 显示用卡名：中文优先，英文回退
export const cardDisplayName = (name) => cardNameZh(name) || name;

// 显示用效果文本：中文优先，英文回退。调用方需要知道卡片名才能查效果。
export const cardEffectDisplay = (name) => cardEffectZh(name);
