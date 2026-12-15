const { spawnSync } = require("node:child_process");
const path = require("node:path");

const root = path.resolve(__dirname, "..");
const bump = spawnSync(process.execPath, [path.join(__dirname, "bump-version.cjs")], {
  cwd: root,
  stdio: "inherit"
});

if (bump.error) {
  throw bump.error;
}
if (bump.status !== 0) {
  process.exit(bump.status || 1);
}

const npm = process.platform === "win32" ? "npm.cmd" : "npm";
const build = spawnSync(npm, ["run", "dist"], {
  cwd: root,
  shell: process.platform === "win32",
  stdio: "inherit"
});

if (build.error) {
  throw build.error;
}
if (build.status !== 0) {
  process.exit(build.status || 1);
}
