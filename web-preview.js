(() => {
  if (window.portailIA) {
    return;
  }

  document.title = "Portail web";
  document.querySelector("#web-preview-notice").hidden = false;
  document.querySelector(".local-badge").textContent = "Aperçu dans ce navigateur";

  const servicesKey = "portail-ia-web-preview-services-v1";
  const projectsKey = "portail-ia-web-preview-projects-v1";
  const promptTemplatesKey = "portail-ia-web-preview-prompts-v1";
  const appearanceKey = "portail-ia-web-preview-appearance-v1";
  const activityKey = "portail-ia-web-preview-activity-v1";
  const customJourneysKey = "portail-ia-web-preview-custom-journeys-v1";
  const maxDocumentsPerProject = 10;
  const maxDocumentBytes = 100 * 1024;
  const maxDocumentContent = 100000;
  const maxDocumentContentTotal = 1000000;
  const maxClipboardLength = 130000;
  const maxProjectImportBytes = window.ProjectTransfer.MAX_IMPORT_BYTES;
  let providersById = new Map();

  function validateAppearance(appearance) {
    if (
      !appearance ||
      typeof appearance !== "object" ||
      !["light", "dark", "gradient"].includes(appearance.mode) ||
      !/^#[0-9a-f]{6}$/i.test(appearance.gradientStart) ||
      !/^#[0-9a-f]{6}$/i.test(appearance.gradientEnd)
    ) {
      throw new Error("Les préférences d’apparence sont invalides.");
    }
    const readPercent = (field, legacyValue, defaultValue) => {
      const value = appearance[field] === undefined ? legacyValue ?? defaultValue : appearance[field];
      if (!Number.isInteger(value) || value < 0 || value > 100) {
        throw new Error("Les préférences d’apparence sont invalides.");
      }
      return value;
    };
    const legacyIntensity = readPercent("intensity", undefined, 65);
    return {
      mode: appearance.mode,
      gradientStart: appearance.gradientStart.toLowerCase(),
      gradientEnd: appearance.gradientEnd.toLowerCase(),
      gradientStartX: readPercent("gradientStartX", undefined, 9),
      gradientStartY: readPercent("gradientStartY", undefined, 0),
      gradientEndX: readPercent("gradientEndX", undefined, 92),
      gradientEndY: readPercent("gradientEndY", undefined, 30),
      gradientStartIntensity: readPercent("gradientStartIntensity", legacyIntensity, 65),
      gradientEndIntensity: readPercent("gradientEndIntensity", legacyIntensity, 65)
    };
  }

  function getAppearance() {
    const stored = localStorage.getItem(appearanceKey);
    if (stored === null) {
      return {
        mode: "light",
        gradientStart: "#e5ddff",
        gradientEnd: "#d9edff",
        gradientStartX: 9,
        gradientStartY: 0,
        gradientEndX: 92,
        gradientEndY: 30,
        gradientStartIntensity: 65,
        gradientEndIntensity: 65
      };
    }
    return validateAppearance(JSON.parse(stored));
  }

  function readServices() {
    const stored = localStorage.getItem(servicesKey);
    if (stored === null) {
      return [];
    }

    const services = JSON.parse(stored);
    if (!Array.isArray(services)) {
      throw new Error("The browser preview service list is invalid.");
    }
    return services;
  }

  function validateServices(services) {
    if (!Array.isArray(services) || new Set(services.map((service) => service.id)).size !== services.length) {
      throw new Error("The browser preview service list is invalid.");
    }

    for (const service of services) {
      if (
        !service ||
        typeof service.id !== "string" ||
        typeof service.name !== "string" ||
        typeof service.url !== "string"
      ) {
        throw new Error("The browser preview service list is invalid.");
      }

      if (service.providerId) {
        const provider = providersById.get(service.providerId);
        if (!provider || service.url !== provider.url || service.name !== provider.name) {
          throw new Error("The browser preview service list contains an invalid provider.");
        }
      } else {
        const url = new URL(service.url);
        if (
          url.protocol !== "https:" ||
          url.username ||
          url.password ||
          url.search ||
          url.hash
        ) {
          throw new Error("Use a safe HTTPS address for a custom AI.");
        }
      }
    }
  }

  function openProvider(providerId) {
    const provider = providersById.get(providerId);
    if (!provider) {
      return Promise.reject(new Error("Unknown AI provider."));
    }
    window.open(provider.url, "_blank", "noopener,noreferrer");
    return Promise.resolve({ mode: "web" });
  }

  function readProjects() {
    const stored = localStorage.getItem(projectsKey);
    if (stored === null) {
      return [];
    }

    const projects = JSON.parse(stored);
    const migratedProjects = Array.isArray(projects)
      ? projects.map((project) => {
          if (!project || typeof project !== "object" || Array.isArray(project)) {
            return project;
          }
          return {
            ...project,
            category: project.category === undefined ? "" : project.category,
            archived: project.archived === undefined ? false : project.archived,
            documents: project.documents === undefined ? [] : project.documents,
            assistantProviderId:
              project.assistantProviderId === undefined ? "" : project.assistantProviderId,
            promptTemplateId:
              project.promptTemplateId === undefined ? "" : project.promptTemplateId,
            lastOpenedAt:
              project.lastOpenedAt === undefined
                ? project.updatedAt || project.createdAt
                : project.lastOpenedAt
          };
        })
      : projects;
    validateProjects(migratedProjects);
    return migratedProjects;
  }

  function validateProjects(projects) {
    const limits = {
      name: 60,
      category: 40,
      purpose: 500,
      instructions: 6000,
      notes: 12000,
      assistantProviderId: 80,
      promptTemplateId: 80
    };
    if (
      !Array.isArray(projects) ||
      projects.length > 100 ||
      new Set(projects.map((project) => project && project.id)).size !== projects.length
    ) {
      throw new Error("The browser preview project list is invalid.");
    }

    for (const project of projects) {
      if (
        !project ||
        typeof project.id !== "string" ||
        !project.id ||
        typeof project.name !== "string" ||
        !project.name.trim() ||
        project.name.length > limits.name ||
        typeof project.category !== "string" ||
        project.category.length > limits.category ||
        typeof project.archived !== "boolean" ||
        typeof project.purpose !== "string" ||
        project.purpose.length > limits.purpose ||
        typeof project.instructions !== "string" ||
        project.instructions.length > limits.instructions ||
        typeof project.notes !== "string" ||
        project.notes.length > limits.notes ||
        typeof project.assistantProviderId !== "string" ||
        project.assistantProviderId.length > limits.assistantProviderId ||
        typeof project.promptTemplateId !== "string" ||
        project.promptTemplateId.length > limits.promptTemplateId ||
        !Array.isArray(project.documents) ||
        project.documents.length > maxDocumentsPerProject ||
        project.documents.some(
          (document) =>
            !document ||
            typeof document.id !== "string" ||
            !document.id ||
            typeof document.name !== "string" ||
            !document.name.trim() ||
            document.name.length > 255 ||
            /[\\/:]/.test(document.name) ||
            typeof document.content !== "string" ||
            !document.content ||
            document.content.length > maxDocumentContent ||
            typeof document.included !== "boolean"
        ) ||
        new Set(project.documents.map((document) => document.id)).size !==
          project.documents.length ||
        typeof project.createdAt !== "string" ||
        !Number.isFinite(Date.parse(project.createdAt)) ||
        typeof project.updatedAt !== "string" ||
        !Number.isFinite(Date.parse(project.updatedAt)) ||
        typeof project.lastOpenedAt !== "string" ||
        !Number.isFinite(Date.parse(project.lastOpenedAt))
      ) {
        throw new Error("The browser preview project list contains invalid entries.");
      }
    }
    const totalDocumentContent = projects.reduce(
      (total, project) =>
        total +
        project.documents.reduce(
          (projectTotal, document) => projectTotal + document.content.length,
          0
        ),
      0
    );
    if (totalDocumentContent > maxDocumentContentTotal) {
      throw new Error("Les documents dépassent la limite de stockage local.");
    }
  }

  async function selectProjectDocuments(projectId) {
    const project = readProjects().find((item) => item.id === projectId);
    if (!project) {
      throw new Error("Sélectionnez un projet valide.");
    }
    const remainingSlots = maxDocumentsPerProject - project.documents.length;
    if (remainingSlots <= 0) {
      throw new Error("Un projet peut contenir au maximum 10 documents.");
    }

    const input = document.createElement("input");
    input.type = "file";
    input.accept = ".txt,.md,.csv,text/plain,text/markdown,text/csv";
    input.multiple = true;
    document.body.append(input);
    const files = await new Promise((resolve) => {
      input.addEventListener(
        "change",
        () => {
          resolve(Array.from(input.files || []));
          input.remove();
        },
        { once: true }
      );
      input.addEventListener(
        "cancel",
        () => {
          resolve([]);
          input.remove();
        },
        { once: true }
      );
      input.click();
    });

    if (files.length > remainingSlots) {
      throw new Error(`Vous pouvez encore ajouter ${remainingSlots} document(s) à ce projet.`);
    }

    const documents = [];
    for (const file of files) {
      if (!/\.(txt|md|csv)$/i.test(file.name)) {
        throw new Error("Seuls les fichiers TXT, MD et CSV sont acceptés.");
      }
      if (file.size > maxDocumentBytes) {
        throw new Error(`${file.name} dépasse la limite de 100 Ko.`);
      }
      let content;
      try {
        content = new TextDecoder("utf-8", { fatal: true }).decode(
          await file.arrayBuffer()
        );
      } catch {
        throw new Error(`${file.name} n’est pas un fichier texte UTF-8 lisible.`);
      }
      if (!content.trim() || content.length > maxDocumentContent || content.includes("\0")) {
        throw new Error(`${file.name} est vide ou ne peut pas être importé.`);
      }
      documents.push({
        id: crypto.randomUUID(),
        name: file.name,
        content,
        included: false
      });
    }
    return documents;
  }

  function safeProjectFilename(name) {
    return (
      name
        .replace(/[<>:"/\\|?*\u0000-\u001f]/g, "-")
        .replace(/[. ]+$/g, "")
        .slice(0, 60) || "projet"
    );
  }

  async function importProject() {
    const input = document.createElement("input");
    input.type = "file";
    input.accept = ".json,application/json";
    document.body.append(input);
    const file = await new Promise((resolve) => {
      input.addEventListener(
        "change",
        () => {
          resolve((input.files || [])[0] || null);
          input.remove();
        },
        { once: true }
      );
      input.addEventListener(
        "cancel",
        () => {
          resolve(null);
          input.remove();
        },
        { once: true }
      );
      input.click();
    });
    if (!file) {
      return null;
    }
    if (file.size > maxProjectImportBytes) {
      throw new Error("Le fichier dépasse la taille maximale autorisée.");
    }
    const project = window.ProjectTransfer.parseProject(await file.text());
    validateProjects([project]);
    return project;
  }

  function readPromptTemplates() {
    const stored = localStorage.getItem(promptTemplatesKey);
    if (stored === null) {
      return [];
    }
    const templates = JSON.parse(stored);
    validatePromptTemplates(templates);
    return templates;
  }

  function validatePromptTemplates(templates) {
    if (
      !Array.isArray(templates) ||
      templates.length > 100 ||
      templates.some(
        (template) =>
          !template ||
          typeof template.id !== "string" ||
          !template.id ||
          typeof template.name !== "string" ||
          !template.name.trim() ||
          template.name.length > 60 ||
          typeof template.content !== "string" ||
          !template.content.trim() ||
          template.content.length > 5000
      ) ||
      new Set(templates.map((template) => template.id)).size !== templates.length
    ) {
      throw new Error("The prompt template list contains invalid entries.");
    }
  }

  function readActivity() {
    const stored = localStorage.getItem(activityKey);
    if (stored === null) {
      return [];
    }
    const items = JSON.parse(stored);
    validateActivity(items);
    return items;
  }

  function validateActivity(items) {
    const actions = new Set([
      "project-created",
      "project-opened",
      "context-previewed",
      "content-copied",
      "assistant-opened"
    ]);
    if (
      !Array.isArray(items) ||
      items.length > 50 ||
      items.some(
        (item) =>
          !item ||
          typeof item.id !== "string" ||
          !item.id ||
          !actions.has(item.action) ||
          typeof item.projectId !== "string" ||
          typeof item.projectName !== "string" ||
          item.projectName.length > 60 ||
          typeof item.createdAt !== "string" ||
          !Number.isFinite(Date.parse(item.createdAt)) ||
          typeof item.detail !== "string" ||
          item.detail.length > 80
      ) ||
      new Set(items.map((item) => item.id)).size !== items.length
    ) {
      throw new Error("The browser preview activity history is invalid.");
    }
  }

  function readCustomJourneys() {
    const stored = localStorage.getItem(customJourneysKey);
    if (stored === null) {
      return [];
    }
    const journeys = JSON.parse(stored);
    validateCustomJourneys(journeys);
    return journeys;
  }

  function validateCustomJourneys(journeys) {
    const limits = {
      title: 60,
      category: 40,
      description: 240,
      purpose: 500,
      instructions: 6000,
      promptName: 60,
      prompt: 5000,
      preferredProviderId: 80
    };
    const tasks = new Set(["writing", "research", "coding", "learning", "analysis", "ideation"]);
    if (
      !Array.isArray(journeys) ||
      journeys.length > 20 ||
      journeys.some(
        (journey) =>
          !journey ||
          typeof journey.id !== "string" ||
          !journey.id ||
          Object.entries(limits).some(
            ([field, limit]) =>
              typeof journey[field] !== "string" ||
              journey[field].length > limit ||
              (["title", "purpose", "promptName", "prompt"].includes(field) &&
                !journey[field].trim())
          ) ||
          !tasks.has(journey.recommendationTask) ||
          typeof journey.createdAt !== "string" ||
          !Number.isFinite(Date.parse(journey.createdAt))
      ) ||
      new Set(journeys.map((journey) => journey.id)).size !== journeys.length
    ) {
      throw new Error("The browser preview custom journeys are invalid.");
    }
  }

  function saveActivity(item) {
    const updatedItems = [item, ...readActivity()].slice(0, 50);
    validateActivity(updatedItems);
    localStorage.setItem(activityKey, JSON.stringify(updatedItems));
    return updatedItems;
  }

  function copyWithExecCommand(text) {
    const textarea = document.createElement("textarea");
    textarea.value = text;
    textarea.setAttribute("readonly", "");
    textarea.style.position = "fixed";
    textarea.style.opacity = "0";
    document.body.append(textarea);
    try {
      textarea.select();
      return document.execCommand("copy");
    } finally {
      textarea.remove();
    }
  }

  window.portailIA = Object.freeze({
    isWebPreview: true,
    getProviders: async () => {
      const response = await fetch("./providers.json");
      if (!response.ok) {
        throw new Error(`Unable to load providers: ${response.status}`);
      }
      const providers = await response.json();
      providersById = new Map(providers.map((provider) => [provider.id, provider]));
      return providers;
    },
    getServices: async () => readServices(),
    saveServices: async (services) => {
      validateServices(services);
      localStorage.setItem(servicesKey, JSON.stringify(services));
      return services;
    },
    getAppearance: async () => getAppearance(),
    saveAppearance: async (appearance) => {
      const validatedAppearance = validateAppearance(appearance);
      localStorage.setItem(appearanceKey, JSON.stringify(validatedAppearance));
      return validatedAppearance;
    },
    getProjects: async () => readProjects(),
    selectProjectDocuments,
    saveProjects: async (projects) => {
      validateProjects(projects);
      localStorage.setItem(projectsKey, JSON.stringify(projects));
      return projects;
    },
    exportProject: async (projectId) => {
      const project = readProjects().find((item) => item.id === projectId);
      if (!project) {
        throw new Error("Sélectionnez un projet valide.");
      }
      validateProjects([project]);
      const blob = new Blob([window.ProjectTransfer.serializeProject(project)], {
        type: "application/json"
      });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `${safeProjectFilename(project.name)}.portail-ia-project.json`;
      document.body.append(link);
      link.click();
      link.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      return { exported: true };
    },
    importProject,
    getPromptTemplates: async () => readPromptTemplates(),
    savePromptTemplates: async (templates) => {
      validatePromptTemplates(templates);
      localStorage.setItem(promptTemplatesKey, JSON.stringify(templates));
      return templates;
    },
    getActivity: async () => readActivity(),
    recordActivity: async (item) => saveActivity(item),
    getCustomJourneys: async () => readCustomJourneys(),
    saveCustomJourneys: async (journeys) => {
      validateCustomJourneys(journeys);
      localStorage.setItem(customJourneysKey, JSON.stringify(journeys));
      return journeys;
    },
    copyText: async (text) => {
      if (typeof text !== "string" || text.length > maxClipboardLength) {
        throw new Error("Invalid clipboard text.");
      }
      try {
        await navigator.clipboard.writeText(text);
        return { copied: true };
      } catch {
        try {
          if (copyWithExecCommand(text)) {
            return { copied: true };
          }
        } catch {
          return { copied: false, manualCopyRequired: true };
        }
        return { copied: false, manualCopyRequired: true };
      }
    },
    openProvider,
    openProviderBrowser: openProvider,
    openProviderWeb: openProvider,
    getDesktopProviders: async () => [],
    configureProviderDesktop: async () => ({ available: false, cancelled: true }),
    forgetProviderDesktop: async () => ({ forgotten: true }),
    logoutProvider: async () => ({ cleared: true })
  });
})();
