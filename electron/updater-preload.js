const { contextBridge, ipcRenderer } = require("electron");

contextBridge.exposeInMainWorld("updater", {
  check: () => ipcRenderer.invoke("updater:check"),
  sync: () => ipcRenderer.invoke("updater:sync"),
  build: () => ipcRenderer.invoke("updater:build"),
  openBackup: () => ipcRenderer.invoke("updater:open-backup"),
  onProgress: (cb) => {
    ipcRenderer.on("updater:progress", (_e, msg) => cb(msg));
  },
});
