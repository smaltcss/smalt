// Lists the photos in a folder as JSON for a Smalt gallery. No dependencies.
// Run it from the folder that holds your page: node album.mjs photos [album.json]
import { existsSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { join, parse, relative, sep } from "node:path";

const stop = (message) => { console.error(message); process.exit(1); };

const [folder, out = folder && join(folder, "album.json")] = process.argv.slice(2);
if (!folder) stop("Usage: node album.mjs <folder with photos> [output.json]");
if (!/\.json$/i.test(out)) stop(`The output must be a .json file, not ${out}`);

// Width and height as the browser shows them, read from the start of each format.
const sizes = {
  jpg(b) {
    if (b.readUInt16BE(0) !== 0xffd8) return;
    let turned;
    for (let i = 2; i < b.length;) {
      if (b[i] !== 0xff) return;
      const marker = b[i + 1];
      if (marker === 0xff) { i++; continue; }
      if (marker >= 0xc0 && marker <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(marker)) {
        const size = [b.readUInt16BE(i + 7), b.readUInt16BE(i + 5)];
        return turned ? size.reverse() : size;
      }
      // Phones often save portrait photos sideways, with a note to turn them.
      if (marker === 0xe1 && b.toString("latin1", i + 4, i + 10) === "Exif\0\0") turned ??= isTurned(b.subarray(i + 10));
      i += 2 + b.readUInt16BE(i + 2);
    }
  },
  png: (b) => b.toString("latin1", 1, 4) === "PNG" && [b.readUInt32BE(16), b.readUInt32BE(20)],
  gif: (b) => b.toString("latin1", 0, 3) === "GIF" && [b.readUInt16LE(6), b.readUInt16LE(8)],
  webp(b) {
    if (b.toString("latin1", 8, 12) !== "WEBP") return;
    const kind = b.toString("latin1", 12, 16);
    if (kind === "VP8X") return [b.readUIntLE(24, 3) + 1, b.readUIntLE(27, 3) + 1];
    if (kind === "VP8 ") return [b.readUInt16LE(26) & 0x3fff, b.readUInt16LE(28) & 0x3fff];
    if (kind === "VP8L") {
      const bits = b.readUInt32LE(21);
      return [(bits & 0x3fff) + 1, ((bits >> 14) & 0x3fff) + 1];
    }
  },
  svg(b) {
    const tag = b.toString("utf8").match(/<svg\b[^>]*>/)?.[0] ?? "";
    const side = (name) => +tag.match(new RegExp(`\\s${name}=["']([\\d.]+)(?:px)?["']`))?.[1];
    const box = tag.match(/\sviewBox=["']([^"']+)/)?.[1].trim().split(/[\s,]+/).map(Number) ?? [];
    return side("width") && side("height") ? [side("width"), side("height")] : box.slice(2);
  },
};
sizes.jpeg = sizes.jpg;

function isTurned(tiff) {
  try {
    const little = tiff.toString("latin1", 0, 2) === "II";
    const u16 = (at) => (little ? tiff.readUInt16LE(at) : tiff.readUInt16BE(at));
    const start = little ? tiff.readUInt32LE(4) : tiff.readUInt32BE(4);
    for (let n = 0; n < u16(start); n++) {
      const at = start + 2 + n * 12;
      if (u16(at) === 0x0112) return u16(at + 8) >= 5;
    }
  } catch {} // damaged notes: treat the photo as upright
  return false;
}

const sizeOf = (file) => {
  try {
    const size = sizes[extension(file)](readFileSync(join(folder, file)));
    if (size?.length === 2 && size.every((n) => n > 0)) return size.map(Math.round);
  } catch {}
};
const extension = (file) => parse(file).ext.slice(1).toLowerCase();
const url = (file) => relative(".", join(folder, file)).split(sep).map(encodeURIComponent).join("/");
const baseName = (file) => parse(file).name.replace(/-large$/i, "").toLowerCase();

// "by-the-lake.jpg" becomes "By the lake". Camera names like IMG_1234 give no caption.
const captionFrom = (file) => {
  const words = parse(file).name.replace(/-large$/i, "").replace(/[-_\s]+/g, " ").trim();
  const camera = /^(img|dsc[fn]?|pxl|dji|gopr|mvimg|p|photo|image|screenshot|whatsapp image)? ?\d{3}/i;
  return camera.test(words) ? "" : words.charAt(0).toUpperCase() + words.slice(1);
};

// Your own text and order survive a second run.
let before = [];
if (existsSync(out)) {
  try { before = JSON.parse(readFileSync(out, "utf8")); } catch { stop(`${out} is not valid JSON. Fix or remove it, then run this again.`); }
  if (!Array.isArray(before)) stop(`${out} is not an album, so it was left alone.`);
}

let names;
try { names = readdirSync(folder).filter((f) => !f.startsWith(".")); } catch { stop(`Cannot read the folder ${folder}`); }
const files = names.filter((f) => Object.hasOwn(sizes, extension(f))).sort((a, b) => a.localeCompare(b, "en", { numeric: true }));

// lake-small.jpg is the small version of lake.jpg or lake-large.jpg, not a photo of its own.
const smallFor = new Map();
for (const file of files) {
  const base = parse(file).name.match(/^(.+)-small$/i)?.[1].toLowerCase();
  if (base && files.some((f) => baseName(f) === base)) smallFor.set(base, file);
}
const isSmall = new Set(smallFor.values());

const unreadable = [];
const found = new Map();
for (const file of files) {
  if (isSmall.has(file)) continue;
  const large = url(file);
  const old = before.find((photo) => photo?.large === large);
  const size = sizeOf(file);
  if (!size) unreadable.push(file);
  if (!size && !old) continue;
  const [width, height] = size ?? [old.width, old.height];
  found.set(large, {
    ...old, large, small: url(smallFor.get(baseName(file)) ?? file), width, height,
    alt: old?.alt ?? "", caption: old?.caption ?? captionFrom(file),
  });
}
if (!found.size) stop(`No photos found in ${folder}, so nothing was written.`);

const known = new Set(before.map((photo) => photo?.large));
const album = [...[...known].filter((l) => found.has(l)), ...[...found.keys()].filter((l) => !known.has(l))].map((l) => found.get(l));
writeFileSync(out, `[\n${album.map((photo) => "  " + JSON.stringify(photo)).join(",\n")}\n]\n`);

console.log(`${out}: ${album.length} photo${album.length === 1 ? "" : "s"}`);
const report = (title, list) => list.length && console.log(`\n${title}\n${list.map((l) => "  " + l).join("\n")}`);
report("Removed, no longer in the folder:", [...known].filter((l) => !found.has(l)));
report('Need a description, write it in "alt":', album.filter((p) => !p.alt).map((p) => p.large));
report("No small version, so the page loads the full photo (add name-small.jpg):", album.filter((p) => p.small === p.large && !/\.svg$/i.test(p.large)).map((p) => p.large));
report("Could not read the size:", unreadable);
report("Skipped, not a format this script reads:", names.filter((f) => /\.(heic|heif|avif|tiff?|bmp|jxl|dng|raw|cr2|nef|arw)$/i.test(f)));
