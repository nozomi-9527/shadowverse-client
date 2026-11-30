// Shared visual constants for the deck builder, lifted from the palette already
// used across the app (CreateDeck/Home) so the redesign stays consistent.

import { CLASS_LABELS_ZH, SET_CODE_LABELS_ZH } from "../../decks/zh/labels";

export const FONT =
  '"Noto Serif JP", "Microsoft YaHei", "PingFang SC", "Noto Sans SC", serif';

export const COLORS = {
  panel: "rgba(40, 44, 52, 0.72)", // column / card panels
  inset: "rgba(0, 0, 0, 0.55)", // recessed areas (deck list, grid bg)
  inset2: "rgba(10, 14, 20, 0.9)",
  row: "rgba(255, 255, 255, 0.05)",
  rowHover: "rgba(72, 171, 224, 0.18)",
  border: "rgba(72, 171, 224, 0.35)",
  glow: "#48abe0",
  gold: "#f3c44b",
  text: "#ffffff",
  textDim: "rgba(255, 255, 255, 0.6)",
  danger: "#e0556b",
};

export const CLASS_LABELS = CLASS_LABELS_ZH;

// Class accent colors for chips / borders.
export const CLASS_COLORS = {
  forest: "#5bbf63",
  sword: "#e6b422",
  rune: "#4a90d9",
  dragon: "#e08a2e",
  abyss: "#b8455a",
  haven: "#e8dca0",
  neutral: "#9aa0a6",
  idolmaster: "#8f9fe8",
  umamusume: "#e8913a",
  vanguard: "#e02020",
  priconne: "#f06ba8",
  grandblue: "#5da9e9",
};

// Human-readable set names, keyed by the filter value used in CreateDeck.
export const SET_LABELS = {
  main: "主系列卡包 (BP01–18)",
  "set 05": "碧蓝幻想",
  "set 22": "灾厄黄昏",
  "set 21": "皇家学园",
  "set 20": "兆与继承者",
  "set 19": "八重制裁",
  "set 18": "新兴都市",
  "set 17": "命运交汇",
  "set 16": "新世界创生",
  "set 15": "预兆的试炼",
  "set 14": "梦之盛宴",
  uma2: "赛马娘 EX",
  "set 13": "黑暗支配",
  "set 12": "弑世者降临",
  sea: "海滨回忆",
  "set 11": "命运之弹",
  vg: "卡片战斗先导者",
  "set 10": "秘仪之神",
  "set 9": "晨昏二重奏",
  "set 8": "异变混沌",
  "set 7": "苍翠钢铁",
  idol: "偶像大师 灰姑娘女孩",
  idol2: "偶像大师 CG EX",
  "set 6": "斗技场的俊杰",
  "set 5": "永劫之兆",
  "set 4": "宇宙神话",
  "set 3": "莱瓦汀之炎",
  uma: "赛马娘 Pretty Derby",
  "set 2": "巴哈姆特君临",
  "set 1": "创世之始",
};

// Ordered list of sets for the dropdown (newest first, matching the old UI).
export const SET_ORDER = [
  "main",
  "set 17", "set 16", "set 15", "set 14", "uma2", "set 13", "set 12", "sea",
  "set 11", "vg", "set 10", "set 9", "set 8", "set 7", "idol", "idol2",
  "set 6", "set 5", "set 4", "set 3", "uma", "set 2", "set 1",
];

// The deck-builder Set filter is keyed by the real set-family code (the card
// number prefix, e.g. "BP01"; sub-bundles like "GFB01a" collapse to "GFB01").
// Order = newest boosters first, then crossovers, special, gloryfinder, worlds
// beyond, showdown/starter decks, then promos.
export const SET_CODE_ORDER = [
  "CP05", "BP22", "BP21",
  "BP20", "BP19", "BP18", "BP17", "BP16", "BP15", "BP14", "BP13", "BP12", "BP11", "BP10", "BP09",
  "BP08", "BP07", "BP06", "BP05", "BP04", "BP03", "BP02", "BP01",
  "ECP02", "ECP01", "PCS01", "CP04", "CP03", "CP02", "CP01", "SP01", "SCS01",
  "GFB01", "GFD02", "GFD01", "SS02", "SS01",
  "SDD06", "SDD05", "SDD04", "SDD03", "SDD02", "SDD01",
  "EBD04", "EBD03", "EBD02", "EBD01",
  "SD08", "SD07", "SD06", "SD05", "SD04", "SD03", "SD02", "SD01",
  "DSD01", "CSD03", "CSD02", "CSD01",
  "ETD03", "ETD02", "ETD01", "PR",
];

// Card names carry an " ADVANCED" suffix so the Game can register Advanced
// evolve cards (it matches name.slice(-8) === "ADVANCED"). That suffix is an
// internal marker, not part of the printed card name, so strip it for display.
export const displayName = (n) =>
  (n || "").replace(/ ADVANCED$/, "").replace(/ TOKEN$/, "");

export const SET_CODE_LABELS = SET_CODE_LABELS_ZH;

// Class filter pills in the card pool: crafts only.
export const CLASS_ORDER = [
  "forest", "sword", "rune", "dragon", "abyss", "haven", "neutral",
];

// Deck Class dropdown: crafts plus the collab classes (a whole deck can be a
// collab class even though the pool filter doesn't need a pill for them).
export const DECK_CLASS_ORDER = [
  ...CLASS_ORDER, "idolmaster", "umamusume", "vanguard", "priconne", "grandblue",
];
