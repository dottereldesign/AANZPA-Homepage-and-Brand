// A single private handoff for the local preview. Nothing here is deployed to Pages.
const fs = require("node:fs");
const path = require("node:path");

const folder = path.resolve(__dirname, "../local-framing");
const file = path.join(folder, "homepage-1.json");

module.exports = function framing(request, response, next) {
  if (request.url !== "/__aanzpa/framing") return next();
  const host = request.headers.host || "";
  const origin = request.headers.origin;
  response.setHeader("Cache-Control", "no-store");
  response.setHeader("Content-Type", "application/json");
  function end(status, body = "") {
    response.statusCode = status;
    response.end(body);
  }
  if (!/^(localhost|127\.0\.0\.1)(:\d+)?$/.test(host) ||
      (origin && origin !== "http://" + host)) return end(403);
  if (request.method === "GET") {
    fs.readFile(file, "utf8", (err, data) => {
      if (!err) return end(200, data);
      end(err.code === "ENOENT" ? 204 : 500);
    });
    return;
  }
  if (request.method !== "POST") return end(405);
  if (!origin || request.headers["content-type"] !== "application/json") return end(403);
  let body = "";
  request.setEncoding("utf8");
  request.on("data", chunk => {
    if (response.writableEnded) return;
    if (body.length + chunk.length > 256 * 1024) return end(413);
    body += chunk;
  });
  request.on("end", () => {
    if (response.writableEnded) return;
    let data;
    try { data = JSON.parse(body); } catch { return end(400); }
    if (data?.version !== 1 || !data.slots?.Hero || !data.crops ||
        !Number.isSafeInteger(data.updatedAt)) return end(400);
    try {
      fs.mkdirSync(folder, {recursive: true});
      const temp = file + "." + process.pid + ".tmp";
      fs.writeFileSync(temp, JSON.stringify(data, null, 2) + "\n");
      fs.renameSync(temp, file);
      end(204);
    } catch (error) {
      console.warn("Unable to save photo framing:", error.message);
      end(500);
    }
  });
};
