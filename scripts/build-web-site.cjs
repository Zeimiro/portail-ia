const fs = require("node:fs");
const path = require("node:path");

const root = path.resolve(__dirname, "..");
const output = path.join(root, "dist-web");
const webFiles = [
  "index.html",
  "styles.css",
  "project-transfer.js",
  "assistant-recommendations.js",
  "guided-journeys.js",
  "web-preview.js",
  "renderer.js",
  "providers.json"
];

fs.rmSync(output, { recursive: true, force: true });
fs.mkdirSync(output, { recursive: true });

for (const file of webFiles) {
  fs.copyFileSync(path.join(root, file), path.join(output, file));
}

fs.cpSync(path.join(root, "assets"), path.join(output, "assets"), { recursive: true });
fs.writeFileSync(path.join(output, ".nojekyll"), "");
console.log(`Built browser site in ${path.relative(root, output)}.`);
