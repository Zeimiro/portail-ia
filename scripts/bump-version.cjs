const fs = require("node:fs");
const path = require("node:path");

const root = path.resolve(__dirname, "..");
const packagePath = path.join(root, "package.json");
const lockPath = path.join(root, "package-lock.json");
const packageInfo = JSON.parse(fs.readFileSync(packagePath, "utf8"));
const lockInfo = JSON.parse(fs.readFileSync(lockPath, "utf8"));

if (packageInfo.version !== lockInfo.version || packageInfo.version !== lockInfo.packages[""].version) {
  throw new Error("package.json and package-lock.json must have the same version.");
}

const match = /^(\d+)\.(\d+)\.(\d+)$/.exec(packageInfo.version);
if (!match) {
  throw new Error("The project version must use major.minor.patch format.");
}

const nextVersion = `${match[1]}.${match[2]}.${Number(match[3]) + 1}`;
packageInfo.version = nextVersion;
lockInfo.version = nextVersion;
lockInfo.packages[""].version = nextVersion;

fs.writeFileSync(packagePath, `${JSON.stringify(packageInfo, null, 2)}\n`, "utf8");
fs.writeFileSync(lockPath, `${JSON.stringify(lockInfo, null, 2)}\n`, "utf8");
console.log(`Building version ${nextVersion}.`);
