const { app, BrowserWindow, clipboard, dialog, ipcMain, session, shell } = require("electron");
const { randomUUID } = require("node:crypto");
const fs = require("node:fs");
const path = require("node:path");
const { pathToFileURL } = require("node:url");
const PROVIDERS = require("./providers.json");
const { createServicesStore } = require("./services-store.cjs");
const { createAppearanceStore } = require("./appearance-store.cjs");
const { createProjectStore, validateProjects } = require("./project-store.cjs");
const { MAX_IMPORT_BYTES, parseProject, serializeProject } = require("./project-transfer.js");
const { createPromptTemplatesStore } = require("./prompt-templates-store.cjs");
const { createActivityStore } = require("./activity-store.cjs");
const { createCustomJourneysStore } = require("./custom-journeys-store.cjs");
const { findInstalledDesktopApp } = require("./desktop-app-discovery.cjs");

const providersById = new Map(PROVIDERS.map((provider) => [provider.id, provider]));
const providerWindows = new Map();
const providerMainWindows = new Map();
let mainWindow = null;

const localSessionData =
  process.env.LOCALAPPDATA || path.join(app.getPath("appData"), "..", "Local");
const appLocalData = path.join(localSessionData, "Portail IA");
const legacyClaudeResetMarker = path.join(appLocalData, "claude-session-reset-v1");
const desktopAppsFile = path.join(appLocalData, "desktop-apps.json");
const servicesFile = path.join(appLocalData, "services.json");
const appearanceFile = path.join(appLocalData, "appearance.json");
const projectsFile = path.join(appLocalData, "projects.json");
const promptTemplatesFile = path.join(appLocalData, "prompt-templates.json");
const activityFile = path.join(appLocalData, "activity.json");
const customJourneysFile = path.join(appLocalData, "custom-journeys.json");
const servicesStore = createServicesStore(servicesFile, providersById);
const appearanceStore = createAppearanceStore(appearanceFile);
const projectStore = createProjectStore(projectsFile);
const promptTemplatesStore = createPromptTemplatesStore(promptTemplatesFile);
const activityStore = createActivityStore(activityFile);
const customJourneysStore = createCustomJourneysStore(customJourneysFile);
app.setPath("sessionData", path.join(appLocalData, "SessionData"));

function getProviderPartition(providerId) {
  return `persist:provider-${providerId}`;
}

function isWindowsApplicationPath(value) {
  return (
    typeof value === "string" &&
    path.isAbsolute(value) &&
    /\.(exe|lnk)$/i.test(value)
  );
}

function readDesktopApps() {
  let data;
  try {
    data = JSON.parse(fs.readFileSync(desktopAppsFile, "utf8"));
  } catch (error) {
    if (error.code === "ENOENT") {
      return {};
    }
    throw error;
  }

  if (!data || typeof data !== "object" || Array.isArray(data)) {
    throw new Error("The desktop app configuration is invalid.");
  }

  for (const [providerId, applicationPath] of Object.entries(data)) {
    if (!providersById.has(providerId) || !isWindowsApplicationPath(applicationPath)) {
      throw new Error("The desktop app configuration contains an invalid entry.");
    }
  }
  return data;
}

function writeDesktopApps(data) {
  fs.mkdirSync(appLocalData, { recursive: true });
  fs.writeFileSync(desktopAppsFile, JSON.stringify(data, null, 2), "utf8");
}

function isSecureExternalUrl(value) {
  try {
    return new URL(value).protocol === "https:";
  } catch {
    return false;
  }
}

function createWindow() {
  const window = new BrowserWindow({
    width: 1080,
    height: 760,
    minWidth: 720,
    minHeight: 560,
    backgroundColor: "#f6f7fb",
    title: "Portail IA",
    webPreferences: {
      preload: path.join(__dirname, "preload.cjs"),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true
    }
  });

  window.webContents.setWindowOpenHandler(({ url }) => {
    if (isSecureExternalUrl(url)) {
      void shell.openExternal(url);
    }
    return { action: "deny" };
  });

  window.webContents.on("will-navigate", (event) => {
    event.preventDefault();
  });

  window.on("closed", () => {
    if (mainWindow === window) {
      mainWindow = null;
    }
    for (const windows of Array.from(providerWindows.values())) {
      for (const providerWindow of Array.from(windows)) {
        if (!providerWindow.isDestroyed()) {
          providerWindow.destroy();
        }
      }
    }
  });

  mainWindow = window;
  void window.loadFile(path.join(__dirname, "index.html"));
}

function isTrustedAppRenderer(event) {
  return event.senderFrame.url === pathToFileURL(path.join(__dirname, "index.html")).href;
}

function assertTrustedAppRenderer(event) {
  if (!isTrustedAppRenderer(event)) {
    throw new Error("Untrusted renderer attempted to use an application action.");
  }
}

function configureProviderWindow(window, providerId) {
  let windows = providerWindows.get(providerId);
  if (!windows) {
    windows = new Set();
    providerWindows.set(providerId, windows);
  }
  windows.add(window);

  window.once("closed", () => {
    windows.delete(window);
    if (windows.size === 0) {
      providerWindows.delete(providerId);
    }
    if (providerMainWindows.get(providerId) === window) {
      providerMainWindows.delete(providerId);
    }
  });

  window.webContents.setWindowOpenHandler(({ url }) => {
    if (!isSecureExternalUrl(url)) {
      return { action: "deny" };
    }

    return {
      action: "allow",
      overrideBrowserWindowOptions: {
        autoHideMenuBar: true,
        webPreferences: {
          partition: getProviderPartition(providerId),
          contextIsolation: true,
          nodeIntegration: false,
          sandbox: true
        }
      }
    };
  });

  window.webContents.on("will-navigate", (event, url) => {
    if (!isSecureExternalUrl(url)) {
      event.preventDefault();
    }
  });

  window.webContents.on("did-create-window", (childWindow) => {
    configureProviderWindow(childWindow, providerId);
  });
}

async function openProviderWindow(providerId, forceWeb = false) {
  const provider = providersById.get(providerId);
  if (!provider) {
    throw new Error("Unknown AI provider.");
  }

  let desktopAppMissing = false;
  if (!forceWeb) {
    const desktopApps = readDesktopApps();
    const applicationPath = desktopApps[providerId];
    if (applicationPath && fs.existsSync(applicationPath)) {
      const error = await shell.openPath(applicationPath);
      if (error) {
        throw new Error(`Unable to launch ${provider.name}: ${error}`);
      }
      return { mode: "desktop" };
    }

    if (applicationPath) {
      delete desktopApps[providerId];
      writeDesktopApps(desktopApps);
      desktopAppMissing = true;
    }
  }

  const existingWindow = providerMainWindows.get(providerId);
  if (existingWindow && !existingWindow.isDestroyed()) {
    existingWindow.focus();
    return { mode: "web", desktopAppMissing };
  }

  const window = new BrowserWindow({
    width: 1180,
    height: 820,
    minWidth: 720,
    minHeight: 560,
    parent: mainWindow || undefined,
    autoHideMenuBar: true,
    title: provider.name,
    webPreferences: {
      partition: getProviderPartition(providerId),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true
    }
  });

  providerMainWindows.set(providerId, window);
  configureProviderWindow(window, providerId);
  void window.loadURL(provider.url).catch((error) => {
    console.error(`Unable to open ${provider.name}:`, error);
    if (!window.isDestroyed()) {
      void dialog.showMessageBox(window, {
        type: "error",
        title: `Impossible d’ouvrir ${provider.name}`,
        message: "Vérifiez votre connexion Internet puis réessayez."
      });
    }
  });
  return { mode: "web", desktopAppMissing };
}

async function openProviderInBrowser(providerId) {
  const provider = providersById.get(providerId);
  if (!provider || !isSecureExternalUrl(provider.url)) {
    throw new Error("Unknown or unsafe AI provider.");
  }

  await shell.openExternal(provider.url);
  return { mode: "browser" };
}

async function configureProviderDesktop(providerId, forceSelection = false) {
  const provider = providersById.get(providerId);
  if (!provider) {
    throw new Error("Unknown AI provider.");
  }
  if (typeof forceSelection !== "boolean") {
    throw new Error("Invalid desktop application selection option.");
  }

  const desktopApps = readDesktopApps();
  const configuredPath = desktopApps[providerId];
  if (!forceSelection && configuredPath && fs.existsSync(configuredPath)) {
    return { available: true, configured: true };
  }

  if (configuredPath && !fs.existsSync(configuredPath)) {
    delete desktopApps[providerId];
    writeDesktopApps(desktopApps);
  }

  if (!forceSelection) {
    const detectedPath = findInstalledDesktopApp(provider, {
      appDataPath: app.getPath("appData"),
      env: process.env,
      shell
    });
    if (detectedPath) {
      desktopApps[providerId] = detectedPath;
      writeDesktopApps(desktopApps);
      return { available: true, configured: true, detected: true };
    }
  }

  if (!provider.desktopDownloadUrl) {
    const { response } = await dialog.showMessageBox(mainWindow, {
      type: "info",
      title: `Application Windows - ${provider.name}`,
      message: `Aucun téléchargement Windows officiel n’est configuré pour ${provider.name}.`,
      detail:
        "Par sécurité, Portail IA ne proposera pas de logiciel tiers non vérifié. Cette IA sera ouverte sur son site officiel.",
      buttons: ["Continuer vers le site"],
      defaultId: 0,
      noLink: true
    });
    if (response !== 0) {
      return { available: false, cancelled: true };
    }

    await openProviderWindow(providerId, true);
    return { available: false, webOpened: true };
  }

  const { response } = await dialog.showMessageBox(mainWindow, {
    type: "question",
    title: `Application Windows - ${provider.name}`,
    message: `Configurer l’application Windows officielle de ${provider.name} ?`,
    detail:
      "Portail IA n’installe pas et n’exécute pas de programme téléchargé. Vous pouvez ouvrir la page officielle, installer le logiciel vous-même, puis sélectionner son fichier .exe ou son raccourci .lnk.",
    buttons: [
      "Sélectionner une application installée",
      "Ouvrir la page officielle",
      "Plus tard"
    ],
    defaultId: 1,
    cancelId: 2,
    noLink: true
  });

  if (response === 2) {
    return { available: true, cancelled: true };
  }

  if (response === 1) {
    await shell.openExternal(provider.desktopDownloadUrl);
    return { available: true, downloadOpened: true };
  }

  const selection = await dialog.showOpenDialog(mainWindow, {
    title: `Sélectionner l’application ${provider.name}`,
    defaultPath: process.env.LOCALAPPDATA || appLocalData,
    properties: ["openFile"],
    filters: [{ name: "Applications Windows", extensions: ["exe", "lnk"] }]
  });

  if (selection.canceled) {
    return { available: true, cancelled: true };
  }

  const applicationPath = selection.filePaths[0];
  if (!isWindowsApplicationPath(applicationPath)) {
    throw new Error("Select an .exe application or a .lnk shortcut.");
  }

  desktopApps[providerId] = applicationPath;
  writeDesktopApps(desktopApps);
  return { available: true, configured: true };
}

async function resetLegacyClaudeSession() {
  if (fs.existsSync(legacyClaudeResetMarker)) {
    return;
  }

  await session.fromPartition("persist:claude").clearStorageData();
  fs.mkdirSync(appLocalData, { recursive: true });
  fs.writeFileSync(legacyClaudeResetMarker, "cleared", "utf8");
}

app.whenReady().then(async () => {
  try {
    await resetLegacyClaudeSession();
  } catch (error) {
    console.error("Unable to clear the previous Claude session:", error);
    dialog.showErrorBox(
      "Réinitialisation de la session Claude",
      "La précédente session Claude n’a pas pu être effacée. Elle ne sera pas utilisée par la nouvelle version."
    );
  }

  createWindow();

  app.on("activate", () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });
});

ipcMain.handle("providers:list", (event) => {
  assertTrustedAppRenderer(event);
  return PROVIDERS.map(({ id, name, brandName, url, aliases, desktopDownloadUrl }) => ({
    id,
    name,
    brandName,
    url,
    aliases,
    desktopDownloadUrl
  }));
});

ipcMain.handle("services:list", (event) => {
  assertTrustedAppRenderer(event);
  return servicesStore.read();
});

ipcMain.handle("services:save", (event, services) => {
  assertTrustedAppRenderer(event);
  return servicesStore.save(services);
});

ipcMain.handle("appearance:get", (event) => {
  assertTrustedAppRenderer(event);
  return appearanceStore.read();
});

ipcMain.handle("appearance:save", (event, appearance) => {
  assertTrustedAppRenderer(event);
  return appearanceStore.save(appearance);
});

ipcMain.handle("projects:list", (event) => {
  assertTrustedAppRenderer(event);
  return projectStore.read();
});

ipcMain.handle("projects:save", (event, projects) => {
  assertTrustedAppRenderer(event);
  return projectStore.save(projects);
});

ipcMain.handle("projects:export", async (event, projectId) => {
  assertTrustedAppRenderer(event);
  if (typeof projectId !== "string") {
    throw new Error("Sélectionnez un projet valide.");
  }
  const project = projectStore.read().find((item) => item.id === projectId);
  if (!project) {
    throw new Error("Sélectionnez un projet valide.");
  }
  validateProjects([project]);

  const safeName = project.name
    .replace(/[<>:"/\\|?*\u0000-\u001f]/g, "-")
    .replace(/[. ]+$/g, "")
    .slice(0, 60);
  const selection = await dialog.showSaveDialog(mainWindow, {
    title: `Exporter le projet ${project.name}`,
    defaultPath: path.join(
      app.getPath("downloads"),
      `${safeName || "projet"}.portail-ia-project.json`
    ),
    filters: [{ name: "Projet Portail IA", extensions: ["json"] }]
  });
  if (selection.canceled || !selection.filePath) {
    return { exported: false, canceled: true };
  }

  fs.writeFileSync(selection.filePath, serializeProject(project), "utf8");
  return { exported: true };
});

ipcMain.handle("projects:import", async (event) => {
  assertTrustedAppRenderer(event);
  const selection = await dialog.showOpenDialog(mainWindow, {
    title: "Importer un projet Portail IA",
    defaultPath: app.getPath("downloads"),
    properties: ["openFile"],
    filters: [{ name: "Projet Portail IA", extensions: ["json"] }]
  });
  if (selection.canceled || selection.filePaths.length === 0) {
    return null;
  }

  const filePath = selection.filePaths[0];
  if (fs.statSync(filePath).size > MAX_IMPORT_BYTES) {
    throw new Error("Le fichier dépasse la taille maximale autorisée.");
  }
  const project = parseProject(fs.readFileSync(filePath, "utf8"));
  validateProjects([project]);
  return project;
});

ipcMain.handle("documents:select", async (event, projectId) => {
  assertTrustedAppRenderer(event);
  if (typeof projectId !== "string") {
    throw new Error("Sélectionnez un projet valide.");
  }
  const project = projectStore.read().find((item) => item.id === projectId);
  if (!project) {
    throw new Error("Sélectionnez un projet valide.");
  }

  const remainingSlots = 10 - project.documents.length;
  if (remainingSlots <= 0) {
    throw new Error("Un projet peut contenir au maximum 10 documents.");
  }

  const selection = await dialog.showOpenDialog(mainWindow, {
    title: `Ajouter des documents à ${project.name}`,
    properties: ["openFile", "multiSelections"],
    filters: [{ name: "Documents texte", extensions: ["txt", "md", "csv"] }]
  });
  if (selection.canceled) {
    return [];
  }
  if (selection.filePaths.length > remainingSlots) {
    throw new Error(`Vous pouvez encore ajouter ${remainingSlots} document(s) à ce projet.`);
  }

  return selection.filePaths.map((filePath) => {
    if (![".txt", ".md", ".csv"].includes(path.extname(filePath).toLowerCase())) {
      throw new Error("Seuls les fichiers TXT, MD et CSV sont acceptés.");
    }
    const file = fs.statSync(filePath);
    if (!file.isFile()) {
      throw new Error("Sélectionnez uniquement des fichiers texte.");
    }
    if (file.size > 100 * 1024) {
      throw new Error(`${path.basename(filePath)} dépasse la limite de 100 Ko.`);
    }

    const fileContent = fs.readFileSync(filePath);
    let content;
    try {
      content = new TextDecoder("utf-8", { fatal: true }).decode(fileContent);
    } catch {
      throw new Error(`${path.basename(filePath)} n’est pas un fichier texte UTF-8 lisible.`);
    }
    if (!content.trim() || content.length > 100000 || content.includes("\0")) {
      throw new Error(`${path.basename(filePath)} est vide ou ne peut pas être importé.`);
    }

    return {
      id: randomUUID(),
      name: path.basename(filePath),
      content,
      included: false
    };
  });
});

ipcMain.handle("prompts:list", (event) => {
  assertTrustedAppRenderer(event);
  return promptTemplatesStore.read();
});

ipcMain.handle("prompts:save", (event, templates) => {
  assertTrustedAppRenderer(event);
  return promptTemplatesStore.save(templates);
});

ipcMain.handle("activity:list", (event) => {
  assertTrustedAppRenderer(event);
  return activityStore.read();
});

ipcMain.handle("activity:record", (event, item) => {
  assertTrustedAppRenderer(event);
  return activityStore.record(item);
});

ipcMain.handle("journeys:list-custom", (event) => {
  assertTrustedAppRenderer(event);
  return customJourneysStore.read();
});

ipcMain.handle("journeys:save-custom", (event, journeys) => {
  assertTrustedAppRenderer(event);
  return customJourneysStore.save(journeys);
});

ipcMain.handle("clipboard:write-text", (event, text) => {
  assertTrustedAppRenderer(event);
  if (typeof text !== "string" || text.length > 130000) {
    throw new Error("Invalid clipboard text.");
  }
  clipboard.writeText(text);
  return { copied: true };
});

ipcMain.handle("provider:open", async (event, providerId) => {
  assertTrustedAppRenderer(event);
  const result = await openProviderWindow(providerId);
  return { opened: true, ...result };
});

ipcMain.handle("provider:open-browser", (event, providerId) => {
  assertTrustedAppRenderer(event);
  return openProviderInBrowser(providerId);
});

ipcMain.handle("provider:open-web", (event, providerId) => {
  assertTrustedAppRenderer(event);
  return openProviderWindow(providerId, true);
});

ipcMain.handle("provider:desktop-apps", (event) => {
  assertTrustedAppRenderer(event);
  const desktopApps = readDesktopApps();
  return Object.keys(desktopApps).filter((providerId) =>
    fs.existsSync(desktopApps[providerId])
  );
});

ipcMain.handle("provider:configure-desktop", (event, providerId, forceSelection = false) => {
  assertTrustedAppRenderer(event);
  return configureProviderDesktop(providerId, forceSelection);
});

ipcMain.handle("provider:forget-desktop", (event, providerId) => {
  assertTrustedAppRenderer(event);
  if (!providersById.has(providerId)) {
    throw new Error("Unknown AI provider.");
  }
  const desktopApps = readDesktopApps();
  delete desktopApps[providerId];
  writeDesktopApps(desktopApps);
  return { forgotten: true };
});

ipcMain.handle("provider:logout", async (event, providerId) => {
  assertTrustedAppRenderer(event);
  const provider = providersById.get(providerId);
  if (!provider) {
    throw new Error("Unknown AI provider.");
  }

  const { response } = await dialog.showMessageBox(mainWindow, {
    type: "warning",
    title: `Effacer la session ${provider.name}`,
    message: `Effacer la session ${provider.name} enregistrée sur cet appareil ?`,
    detail:
      `Cela supprimera les cookies et les données web de ${provider.name} dans Portail IA. La connexion à son application Windows native, si elle existe, est gérée par cette application et ne sera pas modifiée.`,
    buttons: ["Annuler", "Effacer ma session"],
    defaultId: 0,
    cancelId: 0,
    noLink: true
  });

  if (response !== 1) {
    return { cleared: false };
  }

  const windows = providerWindows.get(providerId);
  if (windows) {
    for (const providerWindow of Array.from(windows)) {
      if (!providerWindow.isDestroyed()) {
        providerWindow.destroy();
      }
    }
  }
  await session.fromPartition(getProviderPartition(providerId)).clearStorageData();
  return { cleared: true };
});

app.on("window-all-closed", () => {
  if (process.platform !== "darwin") {
    app.quit();
  }
});
