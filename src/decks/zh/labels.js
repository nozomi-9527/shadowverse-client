// 中文显示标签映射：职业 / 类别 / 稀有度 / 特性 / 卡包。
// 数据键一律保持英文（它们是数据 ID），只提供 key -> 中文显示名。

export const CLASS_LABELS_ZH = {
  forest: "妖精",
  sword: "皇家",
  rune: "巫师",
  dragon: "龙族",
  abyss: "梦魇",
  haven: "主教",
  neutral: "中立",
  idolmaster: "偶像大师 灰姑娘女孩",
  umamusume: "赛马娘 Pretty Derby",
  vanguard: "卡片战斗先导者",
  priconne: "公主连结! Re:Dive",
  grandblue: "碧蓝幻想",
};

export const CARD_TYPE_LABELS = {
  Follower: "从者",
  Spell: "法术",
  Amulet: "护符",
  Equipment: "装备",
  Crest: "纹章",
  Treasure: "财宝",
  Token: "衍生物",
  Evolved: "进化后",
};

// 复合类型（"Follower / Evolved"、"Spell / Token"）整体显示
export const cardTypeLabel = (t) => {
  if (!t) return t;
  return t
    .split("/")
    .map((s) => CARD_TYPE_LABELS[s.trim()] || s.trim())
    .join(" / ");
};

export const RARITY_LABELS = {
  Bronze: "青铜",
  Silver: "白银",
  Gold: "黄金",
  Legendary: "传说",
  "Super Legendary": "超传说",
  Ultimate: "究极",
  Special: "特制",
  "Super Special": "超特制",
  Premium: "高级",
  Promo: "PR卡",
};

export const rarityLabel = (r) => RARITY_LABELS[r] || r;

// 特性（trait）显示名。联名专有名词保留英文；其余为通行简中译名。
export const TRAIT_LABELS = {
  Academic: "学者", Alchemist: "炼金术士", "All-Element": "全属性",
  "Alter Maiden": "异界巫女", Anathema: "神弃者", Angel: "天使",
  "Aqua Force": "蓝色舰队", Arcana: "秘仪", Arcanaform: "秘仪化身",
  Archfiend: "魔侯", Arena: "竞技场", Armed: "武装",
  Arthurian: "亚瑟传说", Assassin: "刺客", Avian: "鸟兽",
  BNW: "美丽新世界", Beast: "野兽", Caon: "卡翁",
  Carmina: "卡米娜", Celestial: "天界", Chef: "厨师",
  Chess: "棋子", Commander: "指挥官", Condemned: "受刑者",
  Cool: "Cool系", Cutthroat: "杀手", Dancer: "舞者",
  Dark: "暗", Deity: "神明", Demon: "魔界",
  Departed: "亡者", Detective: "侦探", Diabolos: "迪亚波罗斯",
  "Draconic Duelist": "龙斗士", "Dragon's Nest": "龙巢", Dragonewt: "龙人",
  Dragonheart: "龙心", Earth: "土", "Earth Sigil": "土之印",
  Eidolon: "幻影", Elf: "妖精", "Elizabeth Park": "伊丽莎白公园",
  Encroacher: "侵蚀者", Eternals: "永恒者", Fable: "寓言",
  "Fae-Touched": "精怪", Faith: "信仰", "Fallen Angel": "堕落天使",
  Festive: "庆典", Fiend: "恶鬼", Fire: "火",
  Forbidden: "禁忌", Forestier: "森之民", "Friendship Club": "挚友会",
  "Geo Gehenna": "地文·狱炎", "Geo Niflhel": "地文·雾冥", "Geo Theogonia": "地文·神统",
  Gigant: "巨人", Goblinoid: "哥布林", Golem: "魔像",
  Gorgon: "蛇发女妖", "Gourmet Guild": "美食公会", Granblue: "碧蓝幻想",
  "Guild Association": "公会", Heir: "继承者", Heroic: "英雄",
  Hunter: "猎人", Idolatry: "偶像崇拜", Insect: "昆虫",
  Kagero: "影狼", Labyrinth: "迷宫", Levin: "雷光",
  Light: "光", Lightborne: "光辉", "Little Lyrical": "小小的抒情诗",
  Loot: "战利品", "Lucent Academy": "流光学园", Luminary: "先导",
  Luminous: "发光", Machina: "机械", Mage: "法师",
  Magna: "玛格纳", Maid: "女仆", Marine: "海洋",
  "Mejiro Family": "目白家", Mercenary: "佣兵", Merchant: "商人",
  "Mercurius Foundation": "墨丘利基金会", Mount: "坐骑", Musical: "音乐剧",
  Natura: "自然", Necromancer: "死灵术士", "New Year": "新年",
  Nightmare: "梦魇", Ninja: "忍者", Noble: "贵族",
  Officer: "士兵", Omen: "预兆", Onmyoji: "阴阳师",
  "Oracle Think Tank": "神谕思想会", "Pale Moon": "苍月", Passion: "Passion系",
  Phoenix: "凤凰", Pixie: "妖精", PriConne: "公主连结",
  Prince: "王子", Princess: "公主", "Princess Connect": "公主连结",
  Puppetry: "人偶", "Rage Legion": "狂怒军团", "Richmond Corporation": "里奇蒙公司",
  "Royal Paladin": "皇家圣骑士", "Sarendia Orphanage": "萨兰蒂亚孤儿院",
  "Seven Crowns": "七冠", "Shadow Paladin": "暗影圣骑士", Shikigami: "式神",
  "Six Dragons": "六龙", "Six-Dragon": "六龙", Supreme: "超克",
  Thief: "盗贼", "Togh Keyoh": "托格·乔", "Tracen Academy": "特雷森学园",
  "Twilight Caravan": "暮光商队", "Twinkle Wish": "星愿", Umamusume: "赛马娘",
  Vampire: "吸血鬼", Vanguard: "先导者", Verdant: "植物族",
  "Ward Office": "区公所", Wasteland: "荒地", Water: "水",
  Weissflugel: "白翼", Wind: "风", Wyrmkin: "龙族",
  Yokai: "妖怪", Zealot: "狂信者", "iM@S CG": "偶像大师 CG",
};

export const traitLabel = (t) => TRAIT_LABELS[t] || t;

export const traitListLabel = (trait) => {
  if (!trait || trait === "-") return trait;
  return trait
    .split("/")
    .map((s) => traitLabel(s.trim()))
    .join(" / ");
};

// 卡包显示名（按卡包代码）。联名系列保留通行译名。
export const SET_CODE_LABELS_ZH = {
  CP05: "碧蓝幻想", BP22: "灾厄黄昏", BP21: "皇家学园",
  BP20: "兆与继承者", BP19: "八重制裁", BP18: "新兴都市",
  BP17: "命运交汇", BP16: "新世界创生", BP15: "预兆的试炼",
  BP14: "梦之盛宴", BP13: "黑暗支配", BP12: "弑世者降临",
  BP11: "命运之弹", BP10: "秘仪之神", BP09: "晨昏二重奏",
  BP08: "异变混沌", BP07: "苍翠钢铁", BP06: "斗技场的俊杰",
  BP05: "永劫之兆", BP04: "宇宙神话", BP03: "莱瓦汀之炎",
  BP02: "巴哈姆特君临", BP01: "创世之始",
  ECP02: "偶像大师 CG EX", ECP01: "赛马娘 EX",
  CP04: "公主连结! Re:Dive",
  CP03: "卡片战斗先导者", CP02: "偶像大师 灰姑娘女孩", CP01: "赛马娘 Pretty Derby",
  SP01: "海滨回忆",
  GFB01: "荣耀探寻 #1", GFD02: "荣耀探寻：凶险的野心",
  GFD01: "荣耀探寻：耀心传说",
  SS02: "异界彼端：龙族", SS01: "异界彼端：皇家",
  SDD01: "决战：妖精", SDD02: "决战：皇家", SDD03: "决战：巫师",
  SDD04: "决战：龙族", SDD05: "决战：梦魇", SDD06: "决战：主教",
  SD01: "起始：高贵妖精公主", SD02: "起始：怨恨之刃",
  SD03: "起始：咒法之谜", SD04: "起始：巨龙的愤怒",
  SD05: "起始：不灭之夜的圆舞曲", SD06: "起始：净秽洗礼",
  CSD03: "联动起始：骑士/启示录", CSD02: "联动起始：Cute/Cool/Passion",
  CSD01: "联动起始：赛马娘", PR: "促销卡（PR）",
  SCS01: "特别卡选 Vol.1",
  PCS01: "豪华套组：公主连结!",
  EBD01: "新手EX：妖精", EBD02: "新手EX：巫师",
  EBD03: "新手EX：梦魇", EBD04: "新手EX：主教",
  SD07: "起始：新的战场", SD08: "起始：不灭之焰",
  DSD01: "DX起始：米斯特莉亚 / 岚雷",
  ETD01: "入门：光之天龙", ETD02: "入门：真壁星", ETD03: "入门：三河口树",
};
