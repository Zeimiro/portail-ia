const fs = require("node:fs");
const path = require("node:path");

const root = path.resolve(__dirname, "..");
const releaseDirectory = path.join(root, "release");
const historyDirectory = path.join(releaseDirectory, "history");
const packageInfo = require(path.join(root, "package.json"));
const version = packageInfo.version;
const versionMatch = /^(\d+)\.(\d+)\.(\d+)$/.exec(version);

if (!versionMatch) {
  throw new Error("The project version must use major.minor.patch format.");
}

const installerName = `Portail IA Setup ${version}.exe`;
const installerPath = path.join(releaseDirectory, installerName);
const blockmapPath = `${installerPath}.blockmap`;
const versionName = `v${version}`;
const versionDirectory = path.join(historyDirectory, versionName);
const stagingDirectory = path.join(historyDirectory, `.staging-${version}`);
const sourceDirectory = path.join(stagingDirectory, "source");
const sourcePaths = [
  ".devcontainer",
  ".github",
  "CHANGELOG.md",
  "assets",
  "desktop-app-discovery.cjs",
  "appearance-store.cjs",
  "assistant-recommendations.js",
  "activity-store.cjs",
  "custom-journeys-store.cjs",
  "guided-journeys.js",
  "README.md",
  "index.html",
  "main.cjs",
  "package.json",
  "package-lock.json",
  "preload.cjs",
  "providers.json",
  "project-store.cjs",
  "project-transfer.js",
  "prompt-templates-store.cjs",
  "renderer.js",
  "services-store.cjs",
  "styles.css",
  "web-preview.js",
  "scripts",
  "test"
];

if (!fs.existsSync(installerPath)) {
  throw new Error(`The built installer is missing: ${installerPath}`);
}
if (fs.existsSync(versionDirectory) || fs.existsSync(stagingDirectory)) {
  throw new Error(`Version ${version} is already archived or has an incomplete archive.`);
}

fs.mkdirSync(sourceDirectory, { recursive: true });
try {
  for (const relativePath of sourcePaths) {
    const sourcePath = path.join(root, relativePath);
    if (!fs.existsSync(sourcePath)) {
      throw new Error(`Cannot archive missing source: ${relativePath}`);
    }
    fs.cpSync(sourcePath, path.join(sourceDirectory, relativePath), { recursive: true });
  }

  fs.copyFileSync(installerPath, path.join(stagingDirectory, installerName));
  if (fs.existsSync(blockmapPath)) {
    fs.copyFileSync(blockmapPath, path.join(stagingDirectory, path.basename(blockmapPath)));
  }
  fs.writeFileSync(
    path.join(stagingDirectory, "manifest.json"),
    `${JSON.stringify(
      {
        version,
        archivedAt: new Date().toISOString(),
        installer: installerName,
        source: "source"
      },
      null,
      2
    )}\n`,
    "utf8"
  );
  fs.renameSync(stagingDirectory, versionDirectory);
} catch (error) {
  if (fs.existsSync(stagingDirectory)) {
    fs.rmSync(stagingDirectory, { recursive: true, force: true });
  }
  throw error;
}

fs.rmSync(installerPath);
if (fs.existsSync(blockmapPath)) {
  fs.rmSync(blockmapPath);
}

const historyVersions = fs
  .readdirSync(historyDirectory, { withFileTypes: true })
  .filter((entry) => entry.isDirectory() && /^v\d+\.\d+\.\d+$/.test(entry.name))
  .map((entry) => entry.name)
  .sort((left, right) => {
    const leftParts = left.slice(1).split(".").map(Number);
    const rightParts = right.slice(1).split(".").map(Number);
    for (let index = 0; index < leftParts.length; index += 1) {
      if (leftParts[index] !== rightParts[index]) {
        return rightParts[index] - leftParts[index];
      }
    }
    return 0;
  });

for (const obsoleteVersion of historyVersions.slice(2)) {
  const obsoleteDirectory = path.resolve(historyDirectory, obsoleteVersion);
  if (!obsoleteDirectory.startsWith(`${path.resolve(historyDirectory)}${path.sep}`)) {
    throw new Error(`Refusing to remove an invalid version path: ${obsoleteVersion}`);
  }
  fs.rmSync(obsoleteDirectory, { recursive: true, force: true });
}

console.log(`Archived version ${version}; kept the two latest releases.`);
