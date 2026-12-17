const fs = require("node:fs");
const path = require("node:path");
const browser = require("browser-sync").create();
const {source, prepareLibrary} = require("./hero-library.cjs");

browser.init({
  server: path.resolve(__dirname, ".."),
  middleware: [require("./framing.cjs"), (request, response, next) => {
    response.setHeader("X-AANZPA-Preview", "desktop-library");
    next();
  }],
  files: ["*.html", "assets/**/*"],
  port: Number(process.argv[2] || 5173),
  host: "127.0.0.1",
  listen: "127.0.0.1",
  ui: false,
  open: false,
  notify: false,
  ghostMode: false
}, error => {
  if (error) throw error;
  // The preview can start immediately, even during the first conversion.
  let pending = Promise.resolve();
  let timer;
  function refresh() {
    clearTimeout(timer);
    timer = setTimeout(() => {
      pending = pending.then(prepareLibrary).then(changed => {
        if (changed) browser.reload();
      }).catch(error => console.warn("Hero library:", error.message));
    }, 350);
  }
  // Never ask a recursive watcher to resolve a missing folder via its parents.
  // The optional desktop collection can be moved while staging stays open.
  let watcher;
  function syncFolder(stat) {
    if (stat?.isDirectory() && !watcher) {
      watcher = browser.watch(source, {ignoreInitial: true, followSymlinks: false});
      watcher.on("all", refresh);
      refresh();
    } else if (!stat?.isDirectory() && watcher) {
      watcher.close();
      watcher = null;
      refresh();
    }
  }
  syncFolder(fs.statSync(source, {throwIfNoEntry: false}));
  if (!watcher) refresh();
  fs.watchFile(source, {interval: 5000, persistent: false}, syncFolder);
});
