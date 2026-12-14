const path = require("node:path");
const browser = require("browser-sync").create();
const {source, prepareLibrary} = require("./hero-library.cjs");

browser.init({
  server: path.resolve(__dirname, ".."),
  middleware: [(request, response, next) => {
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
  browser.watch(source, {ignoreInitial: true, followSymlinks: false}).on("all", refresh);
  refresh();
});
