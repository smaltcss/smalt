// Run with: node build.mjs (no dependencies)
import { readFileSync as read, writeFileSync as write, readdirSync, mkdirSync } from "node:fs";
import { brotliCompressSync, gzipSync } from "node:zlib";

const minCss = (s) => s.replace(/\/\*[\s\S]*?\*\//g, "").replace(/\s+/g, " ")
  .replace(/\s*([{};])\s*/g, "$1").replace(/([:,])\s+/g, "$1").replace(/;}/g, "}").trim();
const minJs = (s) => s.split("\n").map((l) => l.trim()).filter((l) => l && !l.startsWith("//")).join("\n");
const kb = (n) => (n / 1024).toFixed(1);

mkdirSync("dist/css", { recursive: true });
const css = readdirSync("src/css").filter((f) => f.endsWith(".css")).sort().map((f) => {
  const out = minCss(read(`src/css/${f}`, "utf8"));
  write(`dist/css/${f.slice(3)}`, out);
  return out;
}).join("");
const js = minJs(read("src/smalt.js", "utf8"));
write("dist/smalt.min.css", css);
write("dist/smalt.min.js", js);

const { version } = JSON.parse(read("package.json", "utf8"));
write("README.md", read("README.md", "utf8").replace(/smalt@\d+\.\d+\.\d+/g, `smalt@${version}`));

let html = read("src/demo.html", "utf8").replaceAll("{{version}}", version);
for (const [name, code] of [["css", css], ["js", js]]) {
  const sizes = { raw: Buffer.byteLength(code), gzip: gzipSync(code, { level: 9 }).length, brotli: brotliCompressSync(code).length };
  console.log(name, Object.entries(sizes).map(([k, v]) => `${k} ${kb(v)} KB`).join(", "));
  for (const [k, v] of Object.entries(sizes)) html = html.replaceAll(`{{${name}.${k}}}`, kb(v));
}
write("index.html", html);
