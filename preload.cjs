const { contextBridge, ipcRenderer } = require("electron");

contextBridge.exposeInMainWorld(
  "portailIA",
  Object.freeze({
    getProviders: () => ipcRenderer.invoke("providers:list"),
    getServices: () => ipcRenderer.invoke("services:list"),
    saveServices: (services) => ipcRenderer.invoke("services:save", services),
    getAppearance: () => ipcRenderer.invoke("appearance:get"),
    saveAppearance: (appearance) => ipcRenderer.invoke("appearance:save", appearance),
    getProjects: () => ipcRenderer.invoke("projects:list"),
    saveProjects: (projects) => ipcRenderer.invoke("projects:save", projects),
    exportProject: (projectId) => ipcRenderer.invoke("projects:export", projectId),
    importProject: () => ipcRenderer.invoke("projects:import"),
    selectProjectDocuments: (projectId) =>
      ipcRenderer.invoke("documents:select", projectId),
    getPromptTemplates: () => ipcRenderer.invoke("prompts:list"),
    savePromptTemplates: (templates) => ipcRenderer.invoke("prompts:save", templates),
    getActivity: () => ipcRenderer.invoke("activity:list"),
    recordActivity: (item) => ipcRenderer.invoke("activity:record", item),
    getCustomJourneys: () => ipcRenderer.invoke("journeys:list-custom"),
    saveCustomJourneys: (journeys) => ipcRenderer.invoke("journeys:save-custom", journeys),
    copyText: (text) => ipcRenderer.invoke("clipboard:write-text", text),
    openProvider: (providerId) => ipcRenderer.invoke("provider:open", providerId),
    openProviderBrowser: (providerId) => ipcRenderer.invoke("provider:open-browser", providerId),
    openProviderWeb: (providerId) => ipcRenderer.invoke("provider:open-web", providerId),
    getDesktopProviders: () => ipcRenderer.invoke("provider:desktop-apps"),
    configureProviderDesktop: (providerId, forceSelection) =>
      ipcRenderer.invoke("provider:configure-desktop", providerId, forceSelection),
    forgetProviderDesktop: (providerId) =>
      ipcRenderer.invoke("provider:forget-desktop", providerId),
    logoutProvider: (providerId) => ipcRenderer.invoke("provider:logout", providerId)
  })
);
