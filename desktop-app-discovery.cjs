const fs = require("node:fs");
const path = require("node:path");
const { execFileSync } = require("node:child_process");

function normalizeName(value) {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "");
}

function getRegistryApplicationPath(executableName, options) {
  const keys = [
    `HKCU\\Software\\Microsoft\\Windows\\CurrentVersion\\App Paths\\${executableName}`,
    `HKLM\\Software\\Microsoft\\Windows\\CurrentVersion\\App Paths\\${executableName}`,
    `HKLM\\Software\\WOW6432Node\\Microsoft\\Windows\\CurrentVersion\\App Paths\\${executableName}`
  ];

  for (const key of keys) {
    let output;
    try {
      output = options.execFileSync("reg.exe", ["query", key, "/ve"], {
        encoding: "utf8",
        windowsHide: true
      });
    } catch (error) {
      if (error.status === 1) {
        continue;
      }
      throw new Error(`Unable to check Windows App Paths for ${executableName}.`, {
        cause: error
      });
    }

    const match = output.match(/^\s*\(Default\)\s+REG_(EXPAND_)?SZ\s+(.+)$/im);
    if (!match) {
      continue;
    }

    let applicationPath = match[2].trim();
    if (applicationPath.startsWith('"')) {
      applicationPath = applicationPath.match(/^"([^"]+)"/)?.[1] || "";
    }
    if (match[1]) {
      applicationPath = applicationPath.replace(/%([^%]+)%/g, (variable, name) =>
        options.env[name] === undefined ? variable : options.env[name]
      );
    }

    if (
      path.isAbsolute(applicationPath) &&
      path.basename(applicationPath).toLowerCase() === executableName.toLowerCase() &&
      options.fileExists(applicationPath)
    ) {
      return applicationPath;
    }
  }
  return null;
}

function findStartMenuShortcut(directory, provider, options, depth = 0) {
  if (depth > 5) {
    return null;
  }

  let entries;
  try {
    entries = fs.readdirSync(directory, { withFileTypes: true });
  } catch (error) {
    if (error.code === "ENOENT") {
      return null;
    }
    throw error;
  }

  const identifiers = [provider.name, ...(provider.aliases || [])].map(normalizeName);
  const executableNames = provider.desktopExecutableNames.map((name) =>
    name.toLowerCase()
  );

  for (const entry of entries) {
    if (!entry.isFile() || path.extname(entry.name).toLowerCase() !== ".lnk") {
      continue;
    }

    const shortcutName = normalizeName(path.parse(entry.name).name);
    if (!identifiers.some((identifier) => shortcutName.includes(identifier))) {
      continue;
    }

    const shortcutPath = path.join(directory, entry.name);
    const target = options.shell.readShortcutLink(shortcutPath).target;
    if (!target || !path.isAbsolute(target) || !options.fileExists(target)) {
      continue;
    }

    const targetName = path.basename(target).toLowerCase();
    if (executableNames.includes(targetName)) {
      return shortcutPath;
    }
  }

  if (depth === 5) {
    return null;
  }
  for (const entry of entries) {
    if (!entry.isDirectory()) {
      continue;
    }
    const found = findStartMenuShortcut(
      path.join(directory, entry.name),
      provider,
      options,
      depth + 1
    );
    if (found) {
      return found;
    }
  }
  return null;
}

function findInstalledDesktopApp(provider, overrides = {}) {
  const executableNames = provider.desktopExecutableNames;
  if (!Array.isArray(executableNames) || executableNames.length === 0) {
    return null;
  }

  const options = {
    appDataPath: overrides.appDataPath,
    env: overrides.env || process.env,
    execFileSync: overrides.execFileSync || execFileSync,
    fileExists: overrides.fileExists || fs.existsSync,
    programDataPath: overrides.programDataPath,
    shell: overrides.shell
  };

  for (const executableName of executableNames) {
    const found = getRegistryApplicationPath(executableName, options);
    if (found) {
      return found;
    }
  }

  if (!options.shell || typeof options.shell.readShortcutLink !== "function") {
    throw new Error("Windows shortcut inspection is unavailable.");
  }

  const roamingDataPath = options.env.APPDATA || options.appDataPath;
  const programDataPath = options.env.PROGRAMDATA || options.programDataPath || "C:\\ProgramData";
  const startMenuDirectories = [
    roamingDataPath &&
      path.join(roamingDataPath, "Microsoft", "Windows", "Start Menu", "Programs"),
    path.join(programDataPath, "Microsoft", "Windows", "Start Menu", "Programs")
  ].filter(Boolean);

  for (const directory of new Set(startMenuDirectories)) {
    const found = findStartMenuShortcut(directory, provider, options);
    if (found) {
      return found;
    }
  }

  return null;
}

module.exports = { findInstalledDesktopApp };
