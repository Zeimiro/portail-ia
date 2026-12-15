const assert = require("node:assert/strict");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const test = require("node:test");
const providers = require("../providers.json");
const { createServicesStore } = require("../services-store.cjs");
const { findInstalledDesktopApp } = require("../desktop-app-discovery.cjs");

test("keeps added AIs after recreating the local store", () => {
  const directory = fs.mkdtempSync(path.join(os.tmpdir(), "portail-ia-services-"));
  const servicesFile = path.join(directory, "services.json");
  const providersById = new Map(providers.map((provider) => [provider.id, provider]));
  const expected = [
    {
      id: "github-copilot-entry",
      providerId: "github-copilot",
      name: "GitHub Copilot",
      url: "https://github.com/copilot",
      description: "Site officiel",
      initials: "G"
    },
    {
      id: "custom-ai-entry",
      name: "Custom AI",
      url: "https://example.test/assistant",
      description: "Votre accès rapide",
      initials: "C"
    }
  ];

  try {
    const firstRun = createServicesStore(servicesFile, providersById);
    assert.deepEqual(firstRun.read(), []);
    firstRun.save(expected);

    const afterRestart = createServicesStore(servicesFile, providersById);
    assert.deepEqual(afterRestart.read(), expected);
  } finally {
    fs.rmSync(directory, { recursive: true, force: true });
  }
});

test("rejects HTTPS shortcuts containing credentials or query parameters", () => {
  const directory = fs.mkdtempSync(path.join(os.tmpdir(), "portail-ia-services-"));
  const store = createServicesStore(
    path.join(directory, "services.json"),
    new Map(providers.map((provider) => [provider.id, provider]))
  );

  try {
    assert.throws(() =>
      store.save([
        {
          id: "unsafe-link",
          name: "Unsafe AI",
          url: "https://example.test/?token=secret"
        }
      ])
    );
  } finally {
    fs.rmSync(directory, { recursive: true, force: true });
  }
});

test("detects an installed application from its Windows App Paths entry", () => {
  const directory = fs.mkdtempSync(path.join(os.tmpdir(), "portail-ia-installed-app-"));
  const applicationPath = path.join(directory, "Claude.exe");
  fs.writeFileSync(applicationPath, "");

  try {
    const detectedPath = findInstalledDesktopApp(
      {
        name: "Claude",
        aliases: ["claude"],
        desktopExecutableNames: ["Claude.exe"]
      },
      {
        env: {},
        appDataPath: path.join(directory, "roaming"),
        programDataPath: path.join(directory, "programdata"),
        execFileSync: () => `    (Default)    REG_SZ    ${applicationPath}\n`,
        shell: { readShortcutLink: () => ({ target: "" }) }
      }
    );

    assert.equal(detectedPath, applicationPath);
  } finally {
    fs.rmSync(directory, { recursive: true, force: true });
  }
});

test("returns no installed application when registry entries are absent", () => {
  const directory = fs.mkdtempSync(path.join(os.tmpdir(), "portail-ia-no-installed-app-"));

  try {
    const detectedPath = findInstalledDesktopApp(
      {
        name: "Claude",
        aliases: ["claude"],
        desktopExecutableNames: ["Claude.exe"]
      },
      {
        env: {},
        appDataPath: path.join(directory, "roaming"),
        programDataPath: path.join(directory, "programdata"),
        execFileSync: () => {
          const error = new Error("Registry entry not found.");
          error.status = 1;
          throw error;
        },
        shell: { readShortcutLink: () => ({ target: "" }) }
      }
    );

    assert.equal(detectedPath, null);
  } finally {
    fs.rmSync(directory, { recursive: true, force: true });
  }
});

test("detects an installed application from its Start Menu shortcut", () => {
  const directory = fs.mkdtempSync(path.join(os.tmpdir(), "portail-ia-start-menu-app-"));
  const startMenu = path.join(directory, "roaming", "Microsoft", "Windows", "Start Menu", "Programs");
  const shortcutPath = path.join(startMenu, "Claude.lnk");
  const targetPath = path.join(directory, "AnthropicClaude", "Claude.exe");
  fs.mkdirSync(startMenu, { recursive: true });
  fs.mkdirSync(path.dirname(targetPath), { recursive: true });
  fs.writeFileSync(shortcutPath, "");
  fs.writeFileSync(targetPath, "");

  try {
    const detectedPath = findInstalledDesktopApp(
      {
        name: "Claude",
        aliases: ["claude"],
        desktopExecutableNames: ["Claude.exe"]
      },
      {
        env: { APPDATA: path.join(directory, "roaming") },
        programDataPath: path.join(directory, "programdata"),
        execFileSync: () => {
          const error = new Error("Registry entry not found.");
          error.status = 1;
          throw error;
        },
        shell: { readShortcutLink: () => ({ target: targetPath }) }
      }
    );

    assert.equal(detectedPath, shortcutPath);
  } finally {
    fs.rmSync(directory, { recursive: true, force: true });
  }
});
