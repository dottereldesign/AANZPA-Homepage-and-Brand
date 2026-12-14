// Staging only. Keep both the original artwork and the generated catalogue out of Git.
const fs = require("node:fs/promises");
const path = require("node:path");
const {createHash} = require("node:crypto");
const sharp = require("sharp");

const source = path.resolve(__dirname, "../../AANZPA - Photos and Illustrations");
const cache = path.resolve(__dirname, "../local-heroes");
const index = path.join(cache, "index.json");
const supported = /\.(png|jpe?g|webp|avif)$/i;

async function filesIn(dir) {
  const entries = await fs.readdir(dir, {withFileTypes: true}).catch(error => {
    if (error.code === "ENOENT") return [];
    throw error;
  });
  const files = [];
  for (const entry of entries) {
    if (entry.name.startsWith(".")) continue;
    const file = path.join(dir, entry.name);
    if (entry.isDirectory()) files.push(...await filesIn(file));
    if (entry.isFile() && supported.test(entry.name)) files.push(file);
  }
  return files;
}

async function prepareLibrary() {
  const files = await filesIn(source);
  const hero = path.join(source, "hero");
  const order = new Intl.Collator("en", {numeric: true});
  files.sort((a, b) => Number(path.dirname(b) === hero) - Number(path.dirname(a) === hero) ||
    order.compare(a, b));
  await fs.mkdir(cache, {recursive: true});
  const cached = new Set(await fs.readdir(cache));
  const prior = cached.has("index.json") ? JSON.parse(await fs.readFile(index, "utf8")) : [];
  const previous = new Map(prior.map(item => [item.file, item]));
  const results = [];
  for (const filename of files) {
    const file = path.relative(source, filename).split(path.sep).join("/");
    try {
      const {mtimeMs, size} = await fs.stat(filename);
      const old = previous.get(file);
      if (old && old.mtimeMs === mtimeMs && old.size === size &&
          cached.has(old.id + ".webp") && cached.has(old.id + "-thumb.webp")) {
        results.push(old);
        continue;
      }
      const buffer = await fs.readFile(filename);
      const id = createHash("sha256").update(buffer).digest("hex").slice(0, 24);
      for (const [suffix, width, quality] of [["-thumb", 320, 78], ["", 1920, 89]]) {
        const output = id + suffix + ".webp";
        if (cached.has(output)) continue;
        const data = await sharp(buffer).rotate().resize({width, withoutEnlargement: true})
          .webp({quality, effort: 2}).toBuffer();
        await fs.writeFile(path.join(cache, output), data);
        cached.add(output);
      }
      results.push({file, id, mtimeMs, size});
    } catch (error) {
      console.warn("Could not prepare", file, error.message);
    }
  }
  const changed = !cached.has("index.json") || JSON.stringify(prior) !== JSON.stringify(results);
  if (changed) {
    await fs.writeFile(index + ".tmp", JSON.stringify(results));
    await fs.rename(index + ".tmp", index);
    // Only retire generated previews when the last copy of an image leaves the library.
    const active = new Set(results.map(item => item.id));
    for (const id of new Set(prior.map(item => item.id))) {
      if (active.has(id) || !/^[a-f0-9]{24}$/.test(id)) continue;
      for (const suffix of [".webp", "-thumb.webp"]) {
        await fs.rm(path.join(cache, id + suffix), {force: true})
          .catch(error => console.warn("Could not remove old preview", error.message));
      }
    }
    console.log("Desktop image library:", results.length, "images");
  }
  return changed;
}

module.exports = {source, prepareLibrary};
if (require.main === module) prepareLibrary().catch(error => {
  console.error(error.message);
  process.exitCode = 1;
});
