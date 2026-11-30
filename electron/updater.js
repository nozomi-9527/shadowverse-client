// 图形化「同步上游更新」工具（独立窗口）。
// 双击「同步更新.lnk」启动；自动检查上游卡牌数据，一键同步并可选重建。

const { app, BrowserWindow, ipcMain, shell } = require("electron");
const path = require("path");
const { spawn } = require("child_process");
const { runSync } = require("./sync-core");

const ROOT = path.join(__dirname, "..");

// 独立 userData，避免与主客户端争抢 Chromium 缓存
app.setPath("userData", path.join(app.getPath("userData"), "updater"));

let win = null;

function createWindow() {
  win = new BrowserWindow({
    width: 680,
    height: 760,
    minWidth: 560,
    minHeight: 480,
    title: "上游数据同步",
    backgroundColor: "#14161c",
    autoHideMenuBar: true,
    webPreferences: {
      preload: path.join(__dirname, "updater-preload.js"),
      nodeIntegration: false,
      contextIsolation: true,
    },
  });
  win.setMenu(null);
  win.loadFile(path.join(__dirname, "updater.html"));
}

// 只把摘要发给界面，避免传输整份数据文件
function serialize(result) {
  return {
    commits: result.commits,
    failed: result.failed,
    checkedCount: result.files.length,
    changed: result.changed.map((f) => ({
      rel: f.rel,
      status: f.status,
      diff: f.diff || null,
    })),
    newCards: result.newCards,
    missingZh: result.missingZh,
    written: result.written,
    backupDir: result.backupDir ? path.relative(ROOT, result.backupDir) : null,
  };
}

const sendProgress = (msg) => {
  if (win && !win.isDestroyed()) win.webContents.send("updater:progress", msg);
};

ipcMain.handle("updater:check", async () => {
  const result = await runSync({ root: ROOT, checkOnly: true, log: sendProgress });
  return serialize(result);
});

ipcMain.handle("updater:sync", async () => {
  const result = await runSync({ root: ROOT, checkOnly: false, log: sendProgress });
  return serialize(result);
});

// 同步后一键重建前端
ipcMain.handle("updater:build", () =>
  new Promise((resolve) => {
    // 用 cmd.exe /c 显式调用（shell:true 在跑 npm 的 && 链时会错误传递退出码）
    const child = spawn("cmd.exe", ["/d", "/s", "/c", "npm run build"], {
      cwd: ROOT,
      env: { ...process.env, NODE_OPTIONS: "" },
    });
    const forward = (data) => {
      String(data)
        .split(/\r?\n/)
        .filter(Boolean)
        .forEach((line) => sendProgress(line));
    };
    child.stdout.on("data", forward);
    child.stderr.on("data", forward);
    child.on("close", (code) => resolve({ ok: code === 0, code }));
    child.on("error", (e) => resolve({ ok: false, error: e.message }));
  }),
);

ipcMain.handle("updater:open-backup", () => {
  const dir = path.join(ROOT, ".sync-backup");
  shell.openPath(dir);
});

app.whenReady().then(createWindow);
app.on("window-all-closed", () => app.quit());
