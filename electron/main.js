// Shadowverse Evolve 桌面客户端（Electron 主进程）
// 单文件入口：在自身进程中启动游戏服务器（:5000）和静态站点（:3000），
// 然后打开一个独立的桌面窗口。关闭窗口即退出，两个服务随进程一起结束。

const { app, BrowserWindow, dialog } = require("electron");
const path = require("path");
const http = require("http");
const fs = require("fs");
const { spawnSync } = require("child_process");

// 打包版无控制台：把未处理异常写入 userData 日志，便于排查
try {
  const logPath = path.join(app.getPath("userData"), "launch-error.log");
  process.on("uncaughtException", (e) => {
    try { fs.appendFileSync(logPath, `uncaught: ${e.stack}\n`); } catch {}
  });
  process.on("unhandledRejection", (e) => {
    try { fs.appendFileSync(logPath, `rejection: ${e && e.stack}\n`); } catch {}
  });
} catch {}

const ROOT = path.join(__dirname, "..");
const BUILD_DIR = path.join(ROOT, "build");
const PORT = 3000;
const WINDOW_STATE_FILE = path.join(app.getPath("userData"), "window-state.json");

function readWindowState() {
  try {
    const s = JSON.parse(fs.readFileSync(WINDOW_STATE_FILE, "utf8"));
    if (s.width > 400 && s.height > 300) return s;
  } catch { /* 首次启动或文件损坏，用默认值 */ }
  return { width: 1440, height: 900, x: undefined, y: undefined };
}

function saveWindowState(win) {
  try {
    if (!win || win.isDestroyed()) return;
    fs.writeFileSync(WINDOW_STATE_FILE, JSON.stringify({
      ...win.getBounds(),
      maximized: win.isMaximized(),
    }));
  } catch { /* 保存失败不影响使用 */ }
}

// 单实例锁：重复双击时聚焦已有窗口，而不是再起一个冲突的进程
if (!app.requestSingleInstanceLock()) {
  app.quit();
  return;
}

function mime(type) {
  const map = {
    ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8",
    ".css": "text/css; charset=utf-8", ".json": "application/json; charset=utf-8",
    ".png": "image/png", ".jpg": "image/jpeg", ".jpeg": "image/jpeg",
    ".gif": "image/gif", ".svg": "image/svg+xml", ".webp": "image/webp",
    ".ico": "image/x-icon", ".woff": "font/woff", ".woff2": "font/woff2",
    ".ttf": "font/ttf", ".otf": "font/otf", ".mp3": "audio/mpeg",
    ".ogg": "audio/ogg", ".wasm": "application/wasm",
  };
  return map[path.extname(type).toLowerCase()] || "application/octet-stream";
}

// ── 构建新鲜度检测 ──────────────────────────────────────────────
// 比较影响前端产物的源码/数据目录与 build/index.html 的修改时间，
// 源码更新后若未重新构建，客户端会显示旧内容，这里提示用户重建。
const WATCH_DIRS = ["src", "public", "packages"];
const WATCH_FILES = ["package.json", "package-lock.json"];

function newestSourceMtime() {
  let newest = 0;
  function scan(dir) {
    let entries;
    try {
      entries = fs.readdirSync(dir, { withFileTypes: true });
    } catch {
      return;
    }
    for (const e of entries) {
      if (e.name === "node_modules" || e.name === "build" || e.name === ".git") continue;
      const full = path.join(dir, e.name);
      if (e.isDirectory()) scan(full);
      else if (e.isFile()) {
        const m = fs.statSync(full).mtimeMs;
        if (m > newest) newest = m;
      }
    }
  }
  for (const dir of WATCH_DIRS) scan(path.join(ROOT, dir));
  for (const file of WATCH_FILES) {
    try {
      const m = fs.statSync(path.join(ROOT, file)).mtimeMs;
      if (m > newest) newest = m;
    } catch { /* 文件不存在，忽略 */ }
  }
  return newest;
}

function buildIsStale() {
  const index = path.join(BUILD_DIR, "index.html");
  if (!fs.existsSync(index)) return true;
  const builtAt = fs.statSync(index).mtimeMs;
  // 允许 2 秒误差，避免编辑保存与构建时间戳相同造成误报
  return newestSourceMtime() > builtAt + 2000;
}

function rebuild() {
  const npm = process.platform === "win32" ? "npm.cmd" : "npm";
  const result = spawnSync(npm, ["run", "build"], {
    cwd: ROOT,
    stdio: "inherit",
    shell: process.platform === "win32",
  });
  return result.status === 0;
}

function checkBuildFreshness() {
  if (!buildIsStale()) return true;
  const choice = dialog.showMessageBoxSync({
    type: "warning",
    title: "客户端需要更新",
    message: "检测到源码比当前构建更新，直接启动会显示旧内容。",
    detail: "建议重新构建（约 1–3 分钟）后再启动。",
    buttons: ["立即重建并启动", "使用旧版本启动", "取消"],
    defaultId: 0,
    cancelId: 2,
    noLink: true,
  });
  if (choice === 0) {
    if (rebuild()) return true;
    dialog.showErrorBox("构建失败", "重新构建失败，请手动运行 npm run build 后重试。");
    return false;
  }
  return choice === 1; // 用户选择用旧版本启动
}

function startStaticServer() {
  return new Promise((resolve, reject) => {
    const server = http.createServer((req, res) => {
      let pathname;
      try {
        pathname = decodeURIComponent(new URL(req.url, "http://localhost").pathname);
      } catch {
        res.writeHead(400).end("Bad request");
        return;
      }
      let file = path.join(BUILD_DIR, pathname);
      // 安全：限制目录穿越
      if (!file.startsWith(BUILD_DIR)) {
        res.writeHead(403).end("Forbidden");
        return;
      }
      if (!fs.existsSync(file) || fs.statSync(file).isDirectory()) {
        file = path.join(BUILD_DIR, "index.html"); // SPA 路由回退
      }
      if (!fs.existsSync(file)) {
        res.writeHead(404).end("Build files missing. Run npm run build first.");
        return;
      }
      res.writeHead(200, { "Content-Type": mime(file), "Cache-Control": "no-cache" });
      fs.createReadStream(file).pipe(res);
    });
    server.on("error", reject);
    server.listen(PORT, "127.0.0.1", () => resolve(server));
  });
}

async function bootstrap() {
  if (!checkBuildFreshness()) {
    app.quit();
    return;
  }
  if (!fs.existsSync(path.join(BUILD_DIR, "index.html"))) {
    dialog.showErrorBox("启动失败", "未找到构建文件。请先在项目中运行 npm run build。");
    app.quit();
    return;
  }

  // 游戏服务器（Socket.IO :5000）——直接加载服务端模块，它会在 require 时监听
  try {
    require(path.join(ROOT, "server", "index.js"));
  } catch (e) {
    dialog.showErrorBox("服务器启动失败", "无法启动游戏服务器（端口 5000）：\n" + e.message);
    app.quit();
    return;
  }

  // 静态站点（:3000）
  try {
    await startStaticServer();
  } catch (e) {
    dialog.showErrorBox("端口被占用", `无法监听端口 ${PORT}。请先关闭网页版服务（运行 stop.bat）后再启动客户端。\n\n${e.message}`);
    app.quit();
    return;
  }

  const saved = readWindowState();
  const win = new BrowserWindow({
    width: saved.width,
    height: saved.height,
    x: saved.x,
    y: saved.y,
    minWidth: 900,
    minHeight: 600,
    title: "Shadowverse Evolve 模拟器",
    backgroundColor: "#14161c",
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
    },
  });
  if (saved.maximized) win.maximize();

  // 退出时保存窗口大小/位置
  win.on("close", () => saveWindowState(win));
  app.on("before-quit", () => saveWindowState(win));

  win.setMenu(null);
  win.loadURL(`http://localhost:${PORT}/`);

  app.on("second-instance", () => {
    if (win.isMinimized()) win.restore();
    win.focus();
  });
}

app.whenReady().then(bootstrap);
app.on("window-all-closed", () => app.quit());
