// 上游卡牌数据同步核心（CLI 与图形界面共用）。
// 只同步「数据层」文件，不动界面/业务代码，汉化与本地功能修改不会被覆盖。

const https = require("https");
const fs = require("fs");
const path = require("path");

const REPO = "anthonychian/shadowverse-client";
const BRANCH = "main";
const RAW = `https://raw.githubusercontent.com/${REPO}/${BRANCH}/`;
const API = `https://api.github.com/repos/${REPO}`;

// 只包含卡牌数据，不含界面/业务代码
const DATA_FILES = [
  "src/decks/cardData.json",
  "src/decks/cardPrintings.json",
  "src/decks/AllCards.js",
  "src/decks/AllCardsEvo.js",
  "src/decks/AllTokens.js",
  "src/decks/keywords.json",
  "src/decks/doubleEvo.js",
  "src/decks/classLeaders.js",
  "src/decks/renamedCards.json",
  "packages/sve-engine/data/card-defs/deck-cards.json",
  "packages/sve-engine/data/card-defs/MVP.json",
  "packages/sve-engine/data/card-defs/hand-authored-overrides.json",
  "packages/sve-engine/data/card-defs/parsed-stubs.json",
];

function get(url, retries = 3) {
  return new Promise((resolve, reject) => {
    const attempt = (left) => {
      https
        .get(url, { headers: { "User-Agent": "sve-sync-upstream", Accept: "*/*" } }, (res) => {
          if (res.statusCode >= 300 && res.statusCode < 400 && res.headers.location) {
            res.resume();
            resolve(get(res.headers.location, retries));
            return;
          }
          if (res.statusCode !== 200) {
            res.resume();
            if (left > 0) return setTimeout(() => attempt(left - 1), 1500);
            return reject(new Error(`HTTP ${res.statusCode}`));
          }
          let buf = "";
          res.setEncoding("utf8");
          res.on("data", (c) => (buf += c));
          res.on("end", () => resolve(buf));
        })
        .on("error", (e) => {
          if (left > 0) return setTimeout(() => attempt(left - 1), 1500);
          reject(e);
        });
    };
    attempt(retries);
  });
}

const readLocal = (root, rel) => {
  const p = path.join(root, rel);
  return fs.existsSync(p) ? fs.readFileSync(p, "utf8") : null;
};

// JSON 忽略格式差异，其余按文本
function contentOf(rel, text) {
  if (!text) return null;
  if (rel.endsWith(".json")) {
    try {
      return JSON.stringify(JSON.parse(text));
    } catch {
      return text;
    }
  }
  return text.replace(/\r\n/g, "\n");
}

function keyDiff(localText, remoteText) {
  let local, remote;
  try {
    local = JSON.parse(localText);
    remote = JSON.parse(remoteText);
  } catch {
    return null;
  }
  const lk = Object.keys(local);
  const rk = Object.keys(remote);
  return {
    added: rk.filter((k) => !local[k]),
    removed: lk.filter((k) => !remote[k]),
    changed: rk.filter((k) => local[k] && JSON.stringify(local[k]) !== JSON.stringify(remote[k])),
  };
}

/**
 * @param {object} opts
 * @param {string} opts.root   项目根目录
 * @param {boolean} opts.checkOnly  只检查不写入
 * @param {(msg:string)=>void} [opts.log]  进度回调
 * @returns {Promise<object>} 结果摘要
 */
async function runSync({ root, checkOnly = false, log = () => {} }) {
  const result = {
    commits: [],
    files: [],
    changed: [],
    failed: [],
    newCards: [],
    missingZh: [],
    backupDir: null,
    written: [],
  };

  log("正在获取上游提交列表…");
  try {
    const commitText = await get(`${API}/commits?sha=${BRANCH}&per_page=5`);
    const commits = JSON.parse(commitText);
    if (Array.isArray(commits)) {
      result.commits = commits.map((c) => ({
        sha: (c.sha || "").slice(0, 7),
        date: (c.commit?.author?.date || "").slice(0, 10),
        message: (c.commit?.message || "").split("\n")[0],
      }));
    }
  } catch (e) {
    log("无法获取提交列表：" + e.message);
  }

  // 并发下载（限流 4），大文件不必逐个等
  const CONCURRENCY = 4;
  let nextIndex = 0;
  let finished = 0;
  const checkOne = async (i) => {
    const rel = DATA_FILES[i];
    try {
      const remote = await get(RAW + rel);
      const local = readLocal(root, rel);
      const same = contentOf(rel, local) === contentOf(rel, remote);
      const item = { rel, remote, local, status: same ? "same" : local ? "changed" : "new" };
      if (!same && rel.endsWith("cardData.json")) {
        item.diff = keyDiff(local, remote);
      }
      if (!same && rel.endsWith("cardPrintings.json")) {
        item.diff = keyDiff(local, remote);
      }
      result.files[i] = item;
      if (!same) result.changed.push(item);
    } catch (e) {
      log(`  检查失败：${rel}（${e.message}）`);
      result.files[i] = { rel, status: "failed", error: e.message };
      result.failed.push({ rel, error: e.message });
    } finally {
      finished += 1;
      log(`已完成 ${finished}/${DATA_FILES.length} 项检查`);
    }
  };
  const worker = async () => {
    while (true) {
      const i = nextIndex++;
      if (i >= DATA_FILES.length) return;
      await checkOne(i);
    }
  };
  log(`开始检查 ${DATA_FILES.length} 个数据文件…`);
  await Promise.all(Array.from({ length: CONCURRENCY }, worker));
  // 保持文件顺序稳定
  result.files = result.files.filter(Boolean);

  const cardItem = result.changed.find((f) => f.rel.endsWith("cardData.json"));
  if (cardItem?.diff) {
    result.newCards = cardItem.diff.added;
    let zh = {};
    try {
      zh = JSON.parse(readLocal(root, "src/decks/zh/cardDataZh.json") || "{}");
    } catch {}
    result.missingZh = cardItem.diff.added.filter((n) => !zh[n]);
  }

  if (checkOnly || !result.changed.length) {
    return result;
  }

  // 备份后写入
  const stamp = new Date().toISOString().replace(/[:.]/g, "-");
  const backupDir = path.join(root, ".sync-backup", stamp);
  log("正在备份原文件…");
  for (const item of result.changed) {
    const dst = path.join(root, item.rel);
    if (fs.existsSync(dst)) {
      const bak = path.join(backupDir, item.rel);
      fs.mkdirSync(path.dirname(bak), { recursive: true });
      fs.copyFileSync(dst, bak);
    }
  }
  result.backupDir = backupDir;

  log("正在写入新数据…");
  for (const item of result.changed) {
    const dst = path.join(root, item.rel);
    fs.mkdirSync(path.dirname(dst), { recursive: true });
    if (item.rel.endsWith(".json")) JSON.parse(item.remote); // 写前校验
    fs.writeFileSync(dst, item.remote);
    result.written.push(item.rel);
  }

  return result;
}

module.exports = { runSync, DATA_FILES, REPO, BRANCH };
