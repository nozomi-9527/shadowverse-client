#!/usr/bin/env node
/**
 * 从上游 GitHub 仓库同步卡牌数据（命令行版）。
 * 图形界面版：双击「同步更新.lnk」。
 *
 * 用法：
 *   npm run sync:upstream            # 检查并同步有变化的数据文件（自动备份）
 *   npm run sync:upstream -- --check # 只检查，不写入任何文件
 */

const path = require("path");
const { runSync, REPO } = require("../../electron/sync-core");

const ROOT = path.join(__dirname, "..", "..");
const CHECK_ONLY = process.argv.includes("--check");

const INDENT = "  ";

async function main() {
  console.log("==============================================");
  console.log("  上游卡牌数据同步（" + REPO + "）");
  console.log("==============================================\n");

  const result = await runSync({
    root: ROOT,
    checkOnly: CHECK_ONLY,
    log: (msg) => {
      // 下载进度太啰嗦，只在失败或阶段信息时输出
      if (msg.startsWith("已完成 ") || msg.startsWith("开始检查 ")) return;
      if (msg.startsWith("  检查失败")) {
        console.log("  失败：" + msg.slice(8));
        return;
      }
      console.log(msg);
    },
  });

  if (result.commits.length) {
    console.log("\n上游最近提交：");
    for (const c of result.commits) {
      console.log(`  ${c.sha}  ${c.date}  ${c.message}`);
    }
  }

  console.log("\n----------------------------------------------");
  if (result.failed.length) {
    console.log(`⚠ 有 ${result.failed.length} 个文件检查失败（网络问题），状态未确认：`);
    result.failed.forEach((f) => console.log(`    - ${f.rel}（${f.error}）`));
    console.log("");
  }

  if (!result.changed.length) {
    console.log(
      result.failed.length
        ? "✓ 已检查的卡牌数据都是最新（失败项请重试确认）。"
        : "✓ 所有卡牌数据已是最新，无需同步。",
    );
    return;
  }

  for (const item of result.changed) {
    console.log(`\n▶ ${item.rel}${item.status === "new" ? "（新文件）" : ""}`);
    if (item.diff) {
      const { added, removed, changed } = item.diff;
      if (added.length) {
        console.log(`  新增 ${added.length} 张：`);
        added.slice(0, 20).forEach((n) => console.log(`    + ${n}`));
        if (added.length > 20) console.log(`    ... 另有 ${added.length - 20} 张`);
      }
      if (removed.length) {
        console.log(`  删除 ${removed.length} 张：`);
        removed.slice(0, 10).forEach((n) => console.log(`    - ${n}`));
      }
      if (changed.length) {
        console.log(`  修改 ${changed.length} 张：`);
        changed.slice(0, 10).forEach((n) => console.log(`    ~ ${n}`));
      }
    }
  }

  if (result.missingZh.length) {
    console.log(`\n提示：以上新卡中有 ${result.missingZh.length} 张暂无中文，界面上会显示英文。`);
    console.log("      如需汉化，补进 src/decks/zh/cardDataZh.json 即可（键为英文卡名）。");
  }

  if (CHECK_ONLY) {
    console.log("\n（--check 模式：未写入任何文件。去掉 --check 即可同步。）");
    return;
  }

  console.log(`\n备份位置：${path.relative(ROOT, result.backupDir)}`);
  console.log("✓ 同步完成。接下来：");
  console.log("  1. npm run build        # 重新构建前端");
  console.log("  2. 双击启动客户端      # 客户端启动时会检测到 build 过期并可选自动重建");
  console.log("  如出现问题，可从上面的备份目录恢复原文件。");
}

main().catch((e) => {
  console.error("\n同步失败：" + e.message);
  process.exit(1);
});
