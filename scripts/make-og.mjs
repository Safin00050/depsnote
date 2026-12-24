import { readFileSync, writeFileSync } from "node:fs";
import { spawnSync } from "node:child_process";

const mark = readFileSync(new URL("../public/mark.svg", import.meta.url), "utf8")
  .replace(/<\?xml[^>]*>/, "")
  .replace(/<svg[^>]*>/, "")
  .replace("</svg>", "");

const svg = `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
  <rect width="1200" height="630" fill="#f6f7fb"/>
  <circle cx="180" cy="80" r="220" fill="#fd4c00" opacity="0.12"/>
  <circle cx="1040" cy="120" r="200" fill="#3d6bff" opacity="0.10"/>
  <circle cx="860" cy="560" r="180" fill="#fd4c00" opacity="0.08"/>
  <g transform="translate(168 196) scale(3.1)">
    ${mark}
  </g>
  <text x="400" y="300" font-family="Liberation Serif" font-size="92" fill="#1b1d27">Depsnote</text>
  <text x="402" y="360" font-family="Liberation Sans" font-size="28" fill="#5c6170">A dated note of what a package looked like.</text>
</svg>
`;

writeFileSync("/tmp/depsnote-og.svg", svg);
const out = new URL("../public/og.jpg", import.meta.url).pathname;
const converted = spawnSync("ffmpeg", ["-y", "-i", "/tmp/depsnote-og.svg", "-frames:v", "1", "-q:v", "4", out], { encoding: "utf8" });
if (converted.status !== 0) {
  console.error(converted.stderr);
  process.exit(1);
}
console.log("og.jpg", readFileSync(out).length);
