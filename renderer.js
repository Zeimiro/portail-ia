const grid = document.querySelector("#service-grid");
const count = document.querySelector("#service-count");
const form = document.querySelector("#add-form");
const message = document.querySelector("#form-message");
const appMessage = document.querySelector("#app-message");
const appearanceMode = document.querySelector("#appearance-mode");
const gradientOptions = document.querySelector("#appearance-gradient-options");
const gradientStart = document.querySelector("#appearance-gradient-start");
const gradientEnd = document.querySelector("#appearance-gradient-end");
const gradientControls = [
  {
    color: gradientStart,
    x: document.querySelector("#appearance-gradient-start-x"),
    y: document.querySelector("#appearance-gradient-start-y"),
    intensity: document.querySelector("#appearance-gradient-start-intensity")
  },
  {
    color: gradientEnd,
    x: document.querySelector("#appearance-gradient-end-x"),
    y: document.querySelector("#appearance-gradient-end-y"),
    intensity: document.querySelector("#appearance-gradient-end-intensity")
  }
];
const catalogProvider = document.querySelector("#catalog-provider");
const nameInput = document.querySelector("#service-name");
const urlInput = document.querySelector("#service-url");
const addButton = form.querySelector('button[type="submit"]');
const projectCreateForm = document.querySelector("#project-create-form");
const newProjectName = document.querySelector("#new-project-name");
const projectList = document.querySelector("#project-list");
const projectCount = document.querySelector("#project-count");
const projectSearch = document.querySelector("#project-search");
const projectFilter = document.querySelector("#project-filter");
const projectEmpty = document.querySelector("#project-empty");
const projectEditor = document.querySelector("#project-editor");
const projectNameInput = document.querySelector("#project-name");
const projectCategoryInput = document.querySelector("#project-category");
const projectPurposeInput = document.querySelector("#project-purpose");
const projectInstructionsInput = document.querySelector("#project-instructions");
const projectNotesInput = document.querySelector("#project-notes");
const projectDocumentList = document.querySelector("#project-document-list");
const projectImportButton = document.querySelector("#project-import");
const projectExportButton = document.querySelector("#project-export");
const projectProvider = document.querySelector("#project-provider");
const projectPromptTemplate = document.querySelector("#project-prompt-template");
const sharePreview = document.querySelector("#project-share-preview");
const sharePreviewInfo = document.querySelector("#project-preview-info");
const sharePreviewLength = document.querySelector("#project-preview-length");
const copyPreviewButton = document.querySelector("#project-copy-preview");
const projectMessage = document.querySelector("#project-message");
const projectAiMessage = document.querySelector("#project-ai-message");
const clipboardFallback = document.querySelector("#clipboard-fallback");
const promptList = document.querySelector("#prompt-template-list");
const promptCount = document.querySelector("#prompt-count");
const promptEmpty = document.querySelector("#prompt-empty");
const promptEditor = document.querySelector("#prompt-editor");
const promptNameInput = document.querySelector("#prompt-template-name");
const promptContentInput = document.querySelector("#prompt-template-content");
const promptMessage = document.querySelector("#prompt-message");
const recommendationTask = document.querySelector("#recommendation-task");
const recommendationList = document.querySelector("#assistant-recommendations");
const recommendationMessage = document.querySelector("#recommendation-message");
const guidedJourneyGrid = document.querySelector("#guided-journey-grid");
const guidedJourneyMessage = document.querySelector("#guided-journey-message");
const customJourneyForm = document.querySelector("#custom-journey-form");
const customJourneyMessage = document.querySelector("#custom-journey-message");
const customJourneyProvider = document.querySelector("#custom-journey-provider");
const resumeProjectGrid = document.querySelector("#resume-project-grid");
const recentActivityList = document.querySelector("#recent-activity-list");
const sectionNav = document.querySelector("#section-nav");
const sectionNavToggle = document.querySelector("#section-nav-toggle");
const sectionNavButtons = [...document.querySelectorAll("[data-nav-target]")];
const pageSections = [...document.querySelectorAll("[data-page-section]")];
let providerCatalog = [];
let desktopProviders = new Set();
const defaultServices = [];
let savedServices = [];
let savedProjects = [];
let selectedProjectId = null;
let savedPromptTemplates = [];
let savedCustomJourneys = [];
let savedActivity = [];
let selectedPromptTemplateId = null;
let promptEditorOpen = false;
let servicesReady = false;
let journeyCreationInProgress = false;
let pendingShareText = null;
let currentAppearance = {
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
const MAX_CLIPBOARD_LENGTH = 130000;
const providerLogoPaths = Object.freeze({
  claude: "assets/brands/anthropic.svg",
  chatgpt: "assets/brands/chatgpt.svg",
  gemini: "assets/brands/gemini.svg",
  "microsoft-copilot": "assets/brands/microsoft-copilot.svg",
  perplexity: "assets/brands/perplexity.svg",
  "mistral-le-chat": "assets/brands/mistral.svg",
  deepseek: "assets/brands/deepseek.svg",
  "github-copilot": "assets/brands/github-copilot.svg"
});

function colorToRgb(color) {
  const value = color.slice(1);
  return [0, 2, 4].map((offset) => Number.parseInt(value.slice(offset, offset + 2), 16)).join(", ");
}

function applyAppearance(appearance) {
  currentAppearance = appearance;
  document.documentElement.dataset.theme = appearance.mode;
  document.documentElement.style.setProperty("--gradient-start-rgb", colorToRgb(appearance.gradientStart));
  document.documentElement.style.setProperty("--gradient-end-rgb", colorToRgb(appearance.gradientEnd));
  document.documentElement.style.setProperty("--gradient-start-x", `${appearance.gradientStartX}%`);
  document.documentElement.style.setProperty("--gradient-start-y", `${appearance.gradientStartY}%`);
  document.documentElement.style.setProperty("--gradient-end-x", `${appearance.gradientEndX}%`);
  document.documentElement.style.setProperty("--gradient-end-y", `${appearance.gradientEndY}%`);
  document.documentElement.style.setProperty(
    "--gradient-bg-start-opacity",
    (appearance.gradientStartIntensity * 0.0072).toFixed(2)
  );
  document.documentElement.style.setProperty(
    "--gradient-bg-end-opacity",
    (appearance.gradientEndIntensity * 0.0072).toFixed(2)
  );
  document.documentElement.style.setProperty(
    "--gradient-panel-start-opacity",
    (appearance.gradientStartIntensity * 0.003).toFixed(2)
  );
  document.documentElement.style.setProperty(
    "--gradient-panel-end-opacity",
    (appearance.gradientEndIntensity * 0.004).toFixed(2)
  );
  appearanceMode.value = appearance.mode;
  gradientStart.value = appearance.gradientStart;
  gradientEnd.value = appearance.gradientEnd;
  for (const [index, controls] of gradientControls.entries()) {
    const prefix = index === 0 ? "gradientStart" : "gradientEnd";
    controls.x.value = String(appearance[`${prefix}X`]);
    controls.y.value = String(appearance[`${prefix}Y`]);
    controls.intensity.value = String(appearance[`${prefix}Intensity`]);
    document.querySelector(`#appearance-gradient-${index === 0 ? "start" : "end"}-x-value`).value =
      `${appearance[`${prefix}X`]}%`;
    document.querySelector(`#appearance-gradient-${index === 0 ? "start" : "end"}-y-value`).value =
      `${appearance[`${prefix}Y`]}%`;
    document.querySelector(
      `#appearance-gradient-${index === 0 ? "start" : "end"}-intensity-value`
    ).value = `${appearance[`${prefix}Intensity`]}%`;
  }
  gradientOptions.hidden = appearance.mode !== "gradient";
}

function readAppearanceControls() {
  return {
    mode: appearanceMode.value,
    gradientStart: gradientStart.value,
    gradientEnd: gradientEnd.value,
    gradientStartX: Number(gradientControls[0].x.value),
    gradientStartY: Number(gradientControls[0].y.value),
    gradientEndX: Number(gradientControls[1].x.value),
    gradientEndY: Number(gradientControls[1].y.value),
    gradientStartIntensity: Number(gradientControls[0].intensity.value),
    gradientEndIntensity: Number(gradientControls[1].intensity.value)
  };
}

async function saveAppearance() {
  const appearance = readAppearanceControls();
  applyAppearance(appearance);
  try {
    currentAppearance = await window.portailIA.saveAppearance(appearance);
  } catch {
    appMessage.textContent = "Le thème est appliqué, mais ses préférences n’ont pas pu être enregistrées.";
  }
}

appearanceMode.addEventListener("change", () => {
  void saveAppearance();
});

for (const controls of gradientControls) {
  for (const input of [controls.color, controls.x, controls.y, controls.intensity]) {
    input.addEventListener("input", () => {
      const appearance = readAppearanceControls();
      applyAppearance(appearance);
    });
    input.addEventListener("change", () => {
      void saveAppearance();
    });
  }
}

function normalizeName(value) {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim()
    .toLowerCase()
    .replace(/\s+/g, " ");
}

function makeUniqueName(baseName, existingNames, maxLength = 60) {
  const normalizedNames = new Set(existingNames.map(normalizeName));
  const base = baseName.trim().slice(0, maxLength);
  if (!normalizedNames.has(normalizeName(base))) {
    return base;
  }

  for (let suffixNumber = 2; ; suffixNumber += 1) {
    const suffix = ` (${suffixNumber})`;
    const candidate = `${base.slice(0, maxLength - suffix.length)}${suffix}`;
    if (!normalizedNames.has(normalizeName(candidate))) {
      return candidate;
    }
  }
}

function findProvider(name) {
  const normalizedName = normalizeName(name);
  return providerCatalog.find((provider) =>
    [provider.name, ...provider.aliases].some((alias) => normalizeName(alias) === normalizedName)
  );
}

function initializeProviders(providers) {
  providerCatalog = providers;
  catalogProvider.replaceChildren(
    new Option("Choisir une IA…", ""),
    ...providers.map((provider) => {
      const option = document.createElement("option");
      option.value = provider.id;
      option.textContent = provider.name;
      return option;
    })
  );
  projectProvider.replaceChildren(
    new Option("Choisir une IA…", ""),
    ...providers.map((provider) => {
      const option = document.createElement("option");
      option.value = provider.id;
      option.textContent = provider.name;
      return option;
    })
  );
  customJourneyProvider.replaceChildren(
    new Option("Laisser le choix ouvert", ""),
    ...providers.map((provider) => {
      const option = document.createElement("option");
      option.value = provider.id;
      option.textContent = provider.name;
      return option;
    })
  );

  renderServices();
}

catalogProvider.addEventListener("change", () => {
  const provider = providerCatalog.find((item) => item.id === catalogProvider.value);
  if (provider) {
    nameInput.value = provider.name;
  }
});

async function persistServices(services) {
  try {
    savedServices = await window.portailIA.saveServices(services);
    return true;
  } catch {
    message.textContent = "Impossible d’enregistrer les IA sur cet appareil.";
    return false;
  }
}

function isSafeServiceUrl(value) {
  try {
    const url = new URL(value);
    return url.protocol === "https:" && !url.username && !url.password && !url.search && !url.hash;
  } catch {
    return false;
  }
}

function makeServiceCard(service, removable) {
  const card = document.createElement("article");
  card.className = "service-card";

  const provider = service.providerId
    ? providerCatalog.find((item) => item.id === service.providerId)
    : null;
  const logoPath = service.providerId ? providerLogoPaths[service.providerId] : null;
  const icon = document.createElement("span");
  icon.className = `service-icon ${logoPath ? "provider-logo" : "custom"}`;
  icon.setAttribute("aria-hidden", "true");
  if (logoPath) {
    const logo = document.createElement("img");
    logo.className = "service-brand-logo";
    logo.src = logoPath;
    logo.alt = "";
    icon.append(logo);
  } else {
    icon.textContent = service.initials || service.name.slice(0, 1).toUpperCase();
  }

  const info = document.createElement("div");
  info.className = "service-info";
  const name = document.createElement("h3");
  name.textContent = service.name;
  const description = document.createElement("p");
  description.textContent = provider
    ? `${provider.brandName} · ${service.description || "Site officiel"}`
    : service.description || "Assistant IA";
  info.append(name, description);

  const openButton = document.createElement("button");
  openButton.className = "open-button";
  openButton.type = "button";
  openButton.textContent = service.providerId
    ? desktopProviders.has(service.providerId)
      ? "Ouvrir l’app"
      : window.portailIA.isWebPreview
        ? "Ouvrir dans le navigateur"
        : "Ouvrir dans Portail IA"
    : "Ouvrir dans le navigateur";
  openButton.setAttribute("aria-label", `${openButton.textContent} : ${service.name}`);
  openButton.addEventListener("click", () => {
    if (service.providerId) {
      window.portailIA
        .openProvider(service.providerId)
        .then((result) => {
          if (result.desktopAppMissing) {
            desktopProviders.delete(service.providerId);
            renderServices();
            appMessage.textContent = `Application introuvable. ${service.name} s’ouvre sur son site web.`;
          } else if (result.mode === "desktop") {
            appMessage.textContent = `${service.name} a été ouvert dans son application Windows.`;
          }
        })
        .catch(() => {
          appMessage.textContent = `Impossible d’ouvrir ${service.name}. Vérifiez l’application ou la connexion puis réessayez.`;
        });
      return;
    }
    window.open(service.url, "_blank");
  });

  const actions = document.createElement("div");
  actions.className = "service-actions";
  actions.append(openButton);

  if (provider && !window.portailIA.isWebPreview) {
    if (provider.desktopDownloadUrl) {
      const desktopButton = document.createElement("button");
      desktopButton.className = "desktop-button";
      desktopButton.type = "button";
      desktopButton.textContent = desktopProviders.has(provider.id) ? "Changer d’app" : "Installer l’app";
      desktopButton.setAttribute(
        "aria-label",
        `${desktopProviders.has(provider.id) ? "Configurer" : "Installer"} l’application Windows de ${provider.name}`
      );
      desktopButton.addEventListener("click", () => {
        void configureDesktopApp(provider, desktopProviders.has(provider.id));
      });
      actions.append(desktopButton);
    }

    const browserButton = document.createElement("button");
    browserButton.className = "web-button";
    browserButton.type = "button";
    browserButton.textContent = "Navigateur";
    browserButton.title = `Ouvrir ${provider.name} dans le navigateur par défaut`;
    browserButton.setAttribute("aria-label", `Ouvrir ${provider.name} dans le navigateur`);
    browserButton.addEventListener("click", () => {
      window.portailIA.openProviderBrowser(provider.id).then(() => {
        appMessage.textContent = `${provider.name} a été ouvert dans le navigateur.`;
      }).catch(() => {
        appMessage.textContent = `Impossible d’ouvrir ${provider.name} dans le navigateur.`;
      });
    });
    actions.append(browserButton);
  }

  card.append(icon, info, actions);

  if (removable) {
    const removeButton = document.createElement("button");
    removeButton.className = "remove-button";
    removeButton.type = "button";
    removeButton.textContent = "×";
    removeButton.setAttribute("aria-label", `Retirer ${service.name} du portail`);
    removeButton.title = `Retirer ${service.name}`;
    removeButton.addEventListener("click", async () => {
      if (service.providerId) {
        try {
          const result = await window.portailIA.logoutProvider(service.providerId);
          if (!result.cleared) {
            appMessage.textContent = `${service.name} a été conservé dans le portail.`;
            return;
          }
          await window.portailIA.forgetProviderDesktop(service.providerId);
          desktopProviders.delete(service.providerId);
        } catch {
          appMessage.textContent = `Impossible de retirer complètement ${service.name} du portail.`;
          return;
        }
      }

      const remaining = savedServices.filter((item) => item.id !== service.id);
      if (!(await persistServices(remaining))) {
        return;
      }
      renderServices();
      message.textContent = `${service.name} a été retiré de votre portail.`;
    });
    card.append(removeButton);
  }

  return card;
}

async function configureDesktopApp(provider, forceSelection = false) {
  try {
    const result = await window.portailIA.configureProviderDesktop(provider.id, forceSelection);
    if (result.configured) {
      desktopProviders.add(provider.id);
      appMessage.textContent = result.detected
        ? `${provider.name} a été détecté sur cet appareil. « Ouvrir » lancera l’application existante.`
        : `L’application de ${provider.name} est configurée.`;
      renderServices();
    } else if (result.downloadOpened) {
      appMessage.textContent = `Installez ${provider.name} depuis le site officiel, puis choisissez « Installer l’app » pour la sélectionner.`;
    } else if (result.webOpened) {
      appMessage.textContent = `${provider.name} s’ouvre sur son site officiel dans Portail IA.`;
    } else if (result.cancelled) {
      appMessage.textContent = "La configuration de l’application a été annulée.";
    } else if (result.available === false) {
      appMessage.textContent = `Aucune application Windows officielle n’est configurée pour ${provider.name}.`;
    }
  } catch {
    appMessage.textContent = `Impossible de configurer l’application de ${provider.name}.`;
  }
}

function renderServices() {
  const services = [...defaultServices, ...savedServices];
  if (services.length === 0) {
    const emptyState = document.createElement("p");
    emptyState.className = "empty-state";
    emptyState.textContent = "Aucune IA n’est ajoutée. Choisissez un nom dans le catalogue ou entrez son lien HTTPS.";
    grid.replaceChildren(emptyState);
  } else {
    grid.replaceChildren(...services.map((service) => makeServiceCard(service, true)));
  }

  const total = services.length;
  count.textContent = `${total} ${total > 1 ? "assistants" : "assistant"}`;
}

function renderAssistantRecommendations() {
  const recommendations = window.PortailIARecommendations.getRecommendations(
    recommendationTask.value,
    providerCatalog
  );
  recommendationList.replaceChildren();

  recommendations.forEach(({ provider, reason }, index) => {
    const card = document.createElement("article");
    card.className = `recommendation-card${index === 0 ? " recommendation-card-primary" : ""}`;

    const heading = document.createElement("div");
    heading.className = "recommendation-card-heading";
    const icon = document.createElement("span");
    icon.className = "recommendation-icon";
    icon.setAttribute("aria-hidden", "true");
    const logoPath = providerLogoPaths[provider.id];
    if (logoPath) {
      const logo = document.createElement("img");
      logo.src = logoPath;
      logo.alt = "";
      icon.append(logo);
    } else {
      icon.textContent = provider.name.slice(0, 1).toUpperCase();
    }

    const title = document.createElement("div");
    title.className = "recommendation-card-title";
    const rank = document.createElement("span");
    rank.className = "recommendation-rank";
    rank.textContent = index === 0 ? "À essayer en premier" : `Alternative ${index}`;
    const name = document.createElement("h3");
    name.textContent = provider.name;
    const brand = document.createElement("span");
    brand.className = "recommendation-brand";
    brand.textContent = provider.brandName;
    title.append(rank, name, brand);
    heading.append(icon, title);

    const description = document.createElement("p");
    description.className = "recommendation-reason";
    description.textContent = reason;

    const openButton = document.createElement("button");
    openButton.className = "recommendation-open-button";
    openButton.type = "button";
    openButton.textContent = "Essayer cet assistant";
    openButton.addEventListener("click", async () => {
      openButton.disabled = true;
      recommendationMessage.textContent = "";
      try {
        await window.portailIA.openProvider(provider.id);
        recommendationMessage.textContent =
          `${provider.name} est ouvert. Aucun contenu de votre tâche n’a été transmis.`;
      } catch {
        recommendationMessage.textContent =
          `Impossible d’ouvrir ${provider.name}. Vérifiez la connexion puis réessayez.`;
      } finally {
        openButton.disabled = false;
      }
    });

    card.append(heading, description, openButton);
    recommendationList.append(card);
  });
  recommendationMessage.textContent = "";
}

customJourneyForm.querySelector("#custom-journey-title").addEventListener("input", () => {
  const promptName = customJourneyForm.querySelector("#custom-journey-prompt-name");
  if (!promptName.value.trim()) {
    promptName.value = `Parcours · ${customJourneyForm.querySelector("#custom-journey-title").value.trim()}`.slice(
      0,
      60
    );
  }
});

customJourneyForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  if (!servicesReady) {
    customJourneyMessage.textContent = "Les données locales ne sont pas prêtes. Réessayez dans un instant.";
    return;
  }
  if (savedCustomJourneys.length >= 20) {
    customJourneyMessage.textContent =
      "La limite de 20 parcours personnalisés est atteinte. Supprimez-en un avant d’en créer un autre.";
    return;
  }
  const title = customJourneyForm.querySelector("#custom-journey-title").value.trim();
  if (savedCustomJourneys.some((journey) => normalizeName(journey.title) === normalizeName(title))) {
    customJourneyMessage.textContent = "Un parcours personnalisé porte déjà ce nom.";
    return;
  }
  const journey = {
    id: crypto.randomUUID(),
    title,
    category: customJourneyForm.querySelector("#custom-journey-category").value.trim(),
    description: customJourneyForm
      .querySelector("#custom-journey-purpose")
      .value.trim()
      .slice(0, 240),
    purpose: customJourneyForm.querySelector("#custom-journey-purpose").value.trim(),
    instructions: customJourneyForm.querySelector("#custom-journey-instructions").value.trim(),
    promptName: customJourneyForm.querySelector("#custom-journey-prompt-name").value.trim(),
    prompt: customJourneyForm.querySelector("#custom-journey-prompt").value.trim(),
    recommendationTask: customJourneyForm.querySelector("#custom-journey-task").value,
    preferredProviderId: customJourneyProvider.value,
    createdAt: new Date().toISOString()
  };
  try {
    savedCustomJourneys = await window.portailIA.saveCustomJourneys([
      ...savedCustomJourneys,
      journey
    ]);
    customJourneyForm.reset();
    customJourneyMessage.textContent =
      `« ${journey.title} » est enregistré localement. Vous pourrez le réutiliser pour créer un projet.`;
    renderGuidedJourneys();
  } catch {
    customJourneyMessage.textContent = "Impossible d’enregistrer ce parcours sur cet appareil.";
  }
});

function renderGuidedJourneys() {
  const journeys = [
    ...window.PortailIAGuidedJourneys.getGuidedJourneys(),
    ...savedCustomJourneys.map((journey) => ({
      ...journey,
      id: `custom-${journey.id}`,
      customJourneyId: journey.id,
      project: {
        name: journey.title,
        category: journey.category,
        purpose: journey.purpose,
        instructions: journey.instructions
      }
    }))
  ];
  guidedJourneyGrid.replaceChildren();

  for (const [index, journey] of journeys.entries()) {
    const card = document.createElement("article");
    card.className = "journey-card";
    card.dataset.journey = journey.customJourneyId ? "custom" : journey.id;

    const number = document.createElement("span");
    number.className = "journey-number";
    number.textContent = String(index + 1).padStart(2, "0");

    const category = document.createElement("span");
    category.className = "journey-category";
    category.textContent = journey.category;

    const title = document.createElement("h3");
    title.textContent = journey.title;

    const description = document.createElement("p");
    description.textContent = journey.description;

    const button = document.createElement("button");
    button.className = "journey-start-button";
    button.type = "button";
    button.textContent = "Créer le projet";
    button.addEventListener("click", () => {
      void startGuidedJourney(journey);
    });

    card.append(number, category, title, description, button);
    if (journey.customJourneyId) {
      const deleteButton = document.createElement("button");
      deleteButton.className = "journey-delete-button";
      deleteButton.type = "button";
      deleteButton.textContent = "Supprimer ce parcours";
      deleteButton.addEventListener("click", () => {
        void deleteCustomJourney(journey.customJourneyId);
      });
      card.append(deleteButton);
    }
    guidedJourneyGrid.append(card);
  }
}

async function deleteCustomJourney(journeyId) {
  const journey = savedCustomJourneys.find((item) => item.id === journeyId);
  if (!journey || !window.confirm(`Supprimer le parcours « ${journey.title} » ?`)) {
    return;
  }
  const updatedJourneys = savedCustomJourneys.filter((item) => item.id !== journeyId);
  try {
    savedCustomJourneys = await window.portailIA.saveCustomJourneys(updatedJourneys);
    customJourneyMessage.textContent = `Le parcours « ${journey.title} » a été supprimé de cet appareil.`;
    renderGuidedJourneys();
  } catch {
    customJourneyMessage.textContent = "Impossible de supprimer ce parcours sur cet appareil.";
  }
}

async function startGuidedJourney(journey) {
  if (!servicesReady) {
    guidedJourneyMessage.textContent =
      "Les données locales ne sont pas prêtes. Réessayez dans un instant.";
    return;
  }
  if (journeyCreationInProgress) {
    return;
  }
  if (savedProjects.length >= 100) {
    guidedJourneyMessage.textContent =
      "La limite de 100 projets est atteinte. Supprimez ou archivez un projet avant de continuer.";
    return;
  }

  journeyCreationInProgress = true;
  guidedJourneyGrid.querySelectorAll("button").forEach((button) => {
    button.disabled = true;
  });
  guidedJourneyMessage.textContent = "";

  try {
    const existingTemplate = savedPromptTemplates.find(
      (template) =>
        normalizeName(template.name) === normalizeName(journey.promptName) &&
        template.content === journey.prompt
    );
    let promptTemplate = existingTemplate;
    const previousTemplates = savedPromptTemplates;
    const createdTemplate = !existingTemplate;

    if (createdTemplate) {
      if (savedPromptTemplates.length >= 100) {
        guidedJourneyMessage.textContent =
          "La limite de 100 modèles de prompts est atteinte. Supprimez un modèle avant de continuer.";
        return;
      }
      promptTemplate = {
        id: crypto.randomUUID(),
        name: makeUniqueName(
          journey.promptName,
          savedPromptTemplates.map((template) => template.name)
        ),
        content: journey.prompt
      };
      if (!(await persistPromptTemplates([...savedPromptTemplates, promptTemplate]))) {
        guidedJourneyMessage.textContent =
          "Le modèle de prompt n’a pas pu être enregistré sur cet appareil.";
        return;
      }
    }

    const createdAt = new Date().toISOString();
    const project = {
      id: crypto.randomUUID(),
      ...journey.project,
      name: makeUniqueName(
        journey.project.name,
        savedProjects.map((item) => item.name)
      ),
      archived: false,
      notes: "",
      documents: [],
      assistantProviderId:
        journey.preferredProviderId ||
        window.PortailIARecommendations.getRecommendations(
          journey.recommendationTask,
          providerCatalog
        )[0]?.provider.id ||
        "",
      promptTemplateId: promptTemplate.id,
      createdAt,
      updatedAt: createdAt,
      lastOpenedAt: createdAt
    };
    if (!(await persistProjects([...savedProjects, project]))) {
      if (createdTemplate) {
        if (!(await persistPromptTemplates(previousTemplates))) {
          guidedJourneyMessage.textContent =
            "Le projet n’a pas pu être créé et le nouveau modèle est resté dans votre bibliothèque.";
        } else {
          renderPromptLibrary();
          guidedJourneyMessage.textContent =
            "Le projet n’a pas pu être créé. Le modèle préparé a été annulé.";
        }
      } else {
        guidedJourneyMessage.textContent =
          "Le projet n’a pas pu être créé. Le modèle préparé a été annulé.";
      }
      return;
    }

    selectedProjectId = project.id;
    projectSearch.value = "";
    projectFilter.value = "active";
    renderPromptLibrary();
    renderProjects();
    const suggestedProvider = providerCatalog.find(
      (provider) => provider.id === project.assistantProviderId
    );
    projectMessage.textContent =
      `${project.name} est prêt. Vous pouvez compléter le contexte et les documents avant de continuer.`;
    projectAiMessage.textContent =
      `Le modèle « ${promptTemplate.name} » et ${suggestedProvider?.name || "votre assistant préféré"} sont enregistrés avec ce projet. Prévisualisez le contenu avant de le copier ; rien n’est transmis automatiquement.`;
    await recordProjectActivity("project-created", project);
    showPageSection("projects");
  } finally {
    journeyCreationInProgress = false;
    guidedJourneyGrid.querySelectorAll("button").forEach((button) => {
      button.disabled = false;
    });
  }
}

function showPageSection(sectionId) {
  const selectedSection = pageSections.find((section) => section.dataset.pageSection === sectionId);
  if (!selectedSection) {
    return;
  }

  for (const section of pageSections) {
    section.hidden = section !== selectedSection;
  }
  for (const button of sectionNavButtons) {
    if (button.dataset.navTarget === sectionId) {
      button.setAttribute("aria-current", "page");
    } else {
      button.removeAttribute("aria-current");
    }
  }
}

let navigationPinned = false;
sectionNavToggle.addEventListener("click", () => {
  navigationPinned = !navigationPinned;
  sectionNav.classList.toggle("is-expanded", navigationPinned);
  sectionNavToggle.setAttribute("aria-pressed", String(navigationPinned));
  sectionNavToggle.setAttribute(
    "aria-label",
    navigationPinned ? "Désépingler la navigation" : "Épingler la navigation ouverte"
  );
  sectionNavToggle.title = navigationPinned
    ? "Désépingler la navigation"
    : "Épingler la navigation ouverte";
});

for (const button of sectionNavButtons) {
  button.addEventListener("click", () => {
    showPageSection(button.dataset.navTarget);
    if (window.matchMedia("(hover: none)").matches) {
      navigationPinned = false;
      sectionNav.classList.remove("is-expanded");
      sectionNavToggle.setAttribute("aria-pressed", "false");
      sectionNavToggle.setAttribute("aria-label", "Épingler la navigation ouverte");
      sectionNavToggle.title = "Épingler la navigation ouverte";
      button.blur();
    }
  });
}

recommendationTask.addEventListener("change", renderAssistantRecommendations);

async function persistProjects(projects) {
  try {
    savedProjects = await window.portailIA.saveProjects(projects);
    renderHomeDashboard();
    return true;
  } catch {
    projectMessage.textContent = "Impossible d’enregistrer les projets sur cet appareil.";
    return false;
  }
}

async function recordProjectActivity(action, project, detail = "") {
  try {
    savedActivity = await window.portailIA.recordActivity({
      id: crypto.randomUUID(),
      action,
      projectId: project.id,
      projectName: project.name,
      createdAt: new Date().toISOString(),
      detail
    });
    renderHomeDashboard();
    return true;
  } catch {
    return false;
  }
}

function getProjectNextStep(project) {
  if (!project.purpose) {
    return "Définir l’objectif";
  }
  if (!project.instructions) {
    return "Compléter le contexte";
  }
  if (!savedPromptTemplates.some((template) => template.id === project.promptTemplateId)) {
    return "Choisir un modèle de prompt";
  }
  const provider = providerCatalog.find((item) => item.id === project.assistantProviderId);
  return provider ? `Continuer avec ${provider.name}` : "Reprendre le projet";
}

function renderHomeDashboard() {
  if (!resumeProjectGrid || !recentActivityList) {
    return;
  }
  resumeProjectGrid.replaceChildren();
  const recentProjects = savedProjects
    .filter((project) => !project.archived)
    .sort(
      (left, right) =>
        Date.parse(right.lastOpenedAt || right.updatedAt) -
        Date.parse(left.lastOpenedAt || left.updatedAt)
    )
    .slice(0, 4);

  if (recentProjects.length === 0) {
    const empty = document.createElement("p");
    empty.className = "resume-empty";
    empty.textContent = "Vos projets récents apparaîtront ici. Créez-en un ou démarrez avec un parcours guidé.";
    const createButton = document.createElement("button");
    createButton.className = "web-button";
    createButton.type = "button";
    createButton.textContent = "Découvrir les parcours";
    createButton.addEventListener("click", () => showPageSection("journeys"));
    resumeProjectGrid.append(empty, createButton);
  } else {
    for (const project of recentProjects) {
      const card = document.createElement("article");
      card.className = "resume-project-card";
      const category = document.createElement("span");
      category.className = "resume-project-category";
      category.textContent = project.category || "Projet personnel";
      const title = document.createElement("h3");
      title.textContent = project.name;
      const purpose = document.createElement("p");
      purpose.textContent = project.purpose || "Ajoutez un objectif pour guider la suite du projet.";
      const nextStep = document.createElement("span");
      nextStep.className = "resume-project-next";
      nextStep.textContent = getProjectNextStep(project);
      const button = document.createElement("button");
      button.className = "resume-project-button";
      button.type = "button";
      button.textContent = "Reprendre le projet";
      button.addEventListener("click", () => {
        void openProject(project.id);
      });
      card.append(category, title, purpose, nextStep, button);
      resumeProjectGrid.append(card);
    }
  }

  recentActivityList.replaceChildren();
  if (savedActivity.length === 0) {
    const empty = document.createElement("p");
    empty.className = "activity-empty";
    empty.textContent = "Vos actions récentes apparaîtront ici.";
    recentActivityList.append(empty);
    return;
  }

  const actionLabels = {
    "project-created": "Projet créé",
    "project-opened": "Projet repris",
    "context-previewed": "Contenu prévisualisé",
    "content-copied": "Contenu copié",
    "assistant-opened": "Assistant ouvert"
  };
  for (const activity of savedActivity.slice(0, 6)) {
    const item = document.createElement("div");
    item.className = "activity-item";
    const description = document.createElement("div");
    description.className = "activity-item-copy";
    const title = document.createElement("strong");
    title.textContent = actionLabels[activity.action] || "Action";
    const detail = document.createElement("span");
    detail.textContent = [activity.projectName, activity.detail].filter(Boolean).join(" · ");
    const time = document.createElement("time");
    time.dateTime = activity.createdAt;
    time.textContent = new Date(activity.createdAt).toLocaleString("fr-FR", {
      dateStyle: "short",
      timeStyle: "short"
    });
    description.append(title, detail);
    item.append(description, time);
    if (savedProjects.some((project) => project.id === activity.projectId && !project.archived)) {
      item.classList.add("activity-item-actionable");
      item.tabIndex = 0;
      item.setAttribute("role", "button");
      item.setAttribute("aria-label", `Reprendre le projet ${activity.projectName}`);
      item.addEventListener("click", () => {
        void openProject(activity.projectId);
      });
      item.addEventListener("keydown", (event) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          void openProject(activity.projectId);
        }
      });
    }
    recentActivityList.append(item);
  }
}

async function openProject(projectId) {
  const project = savedProjects.find((item) => item.id === projectId && !item.archived);
  if (!project) {
    return;
  }
  const lastOpenedAt = new Date().toISOString();
  const updatedProjects = savedProjects.map((item) =>
    item.id === project.id ? { ...item, lastOpenedAt } : item
  );
  if (!(await persistProjects(updatedProjects))) {
    return;
  }
  selectedProjectId = project.id;
  projectSearch.value = "";
  projectFilter.value = "active";
  projectMessage.textContent = "";
  projectAiMessage.textContent = "";
  renderProjects();
  const updatedProject = savedProjects.find((item) => item.id === project.id);
  if (!(await recordProjectActivity("project-opened", updatedProject))) {
    projectMessage.textContent = "Le projet est ouvert, mais l’historique local n’a pas pu être mis à jour.";
  }
  showPageSection("projects");
}

function renderProjectList() {
  projectList.replaceChildren();
  const activeCount = savedProjects.filter((project) => !project.archived).length;
  const archivedCount = savedProjects.length - activeCount;
  projectCount.textContent = `${activeCount} actifs · ${archivedCount} archivés`;
  const searchTerm = normalizeName(projectSearch.value);
  const visibleProjects = savedProjects.filter((project) => {
    if (projectFilter.value === "active" && project.archived) {
      return false;
    }
    if (projectFilter.value === "archived" && !project.archived) {
      return false;
    }
    if (!searchTerm) {
      return true;
    }
    return normalizeName(
      [
        project.name,
        project.category,
        project.purpose,
        project.instructions,
        project.notes
      ].join(" ")
    ).includes(searchTerm);
  });

  if (visibleProjects.length === 0) {
    const empty = document.createElement("p");
    empty.className = "project-list-empty";
    empty.textContent =
      savedProjects.length === 0
        ? "Aucun projet pour le moment."
        : "Aucun projet ne correspond à la recherche ou au filtre.";
    projectList.append(empty);
  } else {
    for (const project of visibleProjects) {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "project-list-item";
      button.setAttribute("aria-pressed", String(project.id === selectedProjectId));
      const name = document.createElement("span");
      name.className = "project-list-name";
      name.textContent = project.name;
      const detail = document.createElement("span");
      detail.className = "project-list-detail";
      detail.textContent =
        [project.category, project.purpose].filter(Boolean).join(" · ") || "Aucun détail défini";
      button.append(name, detail);
      button.addEventListener("click", () => {
        if (project.id === selectedProjectId) {
          return;
        }
        if (
          hasUnsavedProjectChanges() &&
          !window.confirm("Abandonner les modifications non enregistrées ?")
        ) {
          return;
        }
        void openProject(project.id);
      });
      projectList.append(button);
    }
  }

}

function renderProjectEditor() {
  invalidateSharePreview();
  const selectedProject = savedProjects.find((project) => project.id === selectedProjectId);
  projectEmpty.hidden = Boolean(selectedProject);
  projectEditor.hidden = !selectedProject;
  if (!selectedProject) {
    return;
  }

  projectNameInput.value = selectedProject.name;
  projectCategoryInput.value = selectedProject.category;
  projectPurposeInput.value = selectedProject.purpose;
  projectInstructionsInput.value = selectedProject.instructions;
  projectNotesInput.value = selectedProject.notes;
  projectProvider.value = providerCatalog.some(
    (provider) => provider.id === selectedProject.assistantProviderId
  )
    ? selectedProject.assistantProviderId
    : "";
  projectPromptTemplate.value = savedPromptTemplates.some(
    (template) => template.id === selectedProject.promptTemplateId
  )
    ? selectedProject.promptTemplateId
    : "";
  document.querySelector("#project-archive").hidden = selectedProject.archived;
  document.querySelector("#project-restore").hidden = !selectedProject.archived;
  renderProjectDocuments();
}

function renderProjects() {
  renderProjectList();
  renderProjectEditor();
}

function hasUnsavedProjectChanges() {
  const project = savedProjects.find((item) => item.id === selectedProjectId);
  return Boolean(
    project &&
      (project.name !== projectNameInput.value ||
        project.category !== projectCategoryInput.value ||
        project.purpose !== projectPurposeInput.value ||
        project.instructions !== projectInstructionsInput.value ||
        project.notes !== projectNotesInput.value ||
        project.assistantProviderId !== projectProvider.value ||
        project.promptTemplateId !== projectPromptTemplate.value)
  );
}

function getProjectContext() {
  const project = savedProjects.find((item) => item.id === selectedProjectId);
  if (!project) {
    return "";
  }

  const sections = [`Projet : ${projectNameInput.value.trim()}`];
  const category = projectCategoryInput.value.trim();
  const purpose = projectPurposeInput.value.trim();
  const instructions = projectInstructionsInput.value.trim();
  const notes = projectNotesInput.value.trim();
  if (category) {
    sections.push(`Catégorie : ${category}`);
  }
  if (purpose) {
    sections.push(`Objectif :\n${purpose}`);
  }
  if (instructions) {
    sections.push(`Contexte et consignes :\n${instructions}`);
  }
  if (notes) {
    sections.push(`Notes :\n${notes}`);
  }
  const documents = getIncludedProjectDocuments(project);
  if (documents) {
    sections.push(`Documents sélectionnés :\n${documents}`);
  }
  return sections.join("\n\n");
}

function getIncludedProjectDocuments(project) {
  return project.documents
    .filter((document) => document.included)
    .map((document) => `--- ${document.name} ---\n${document.content}`)
    .join("\n\n");
}

function renderProjectDocuments() {
  projectDocumentList.replaceChildren();
  const project = savedProjects.find((item) => item.id === selectedProjectId);
  if (!project) {
    return;
  }
  if (project.documents.length === 0) {
    const empty = document.createElement("p");
    empty.className = "project-document-empty";
    empty.textContent = "Aucun document ajouté.";
    projectDocumentList.append(empty);
    return;
  }

  for (const projectDocument of project.documents) {
    const item = document.createElement("div");
    item.className = "project-document-item";
    const label = document.createElement("label");
    label.className = "project-document-info";
    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.checked = projectDocument.included;
    checkbox.setAttribute(
      "aria-label",
      `Inclure ${projectDocument.name} dans le contexte copié`
    );
    checkbox.addEventListener("change", async () => {
      invalidateSharePreview();
      const documents = project.documents.map((entry) =>
        entry.id === projectDocument.id
          ? { ...entry, included: checkbox.checked }
          : entry
      );
      if (await saveProjectDocuments(project.id, documents)) {
        projectMessage.textContent = checkbox.checked
          ? `${projectDocument.name} sera inclus dans le contexte copié.`
          : `${projectDocument.name} ne sera pas inclus dans le contexte copié.`;
      } else {
        renderProjectDocuments();
      }
    });
    const name = document.createElement("span");
    name.className = "project-document-name";
    name.textContent = projectDocument.name;
    const size = document.createElement("span");
    size.className = "project-document-size";
    size.textContent = `${projectDocument.content.length.toLocaleString("fr-FR")} caractères`;
    label.append(checkbox, name, size);

    const removeButton = document.createElement("button");
    removeButton.type = "button";
    removeButton.className = "project-document-remove";
    removeButton.textContent = "×";
    removeButton.title = `Retirer ${projectDocument.name}`;
    removeButton.setAttribute("aria-label", `Retirer le document ${projectDocument.name}`);
    removeButton.addEventListener("click", async () => {
      if (!window.confirm(`Retirer « ${projectDocument.name} » du projet ?`)) {
        return;
      }
      const documents = project.documents.filter(
        (entry) => entry.id !== projectDocument.id
      );
      if (await saveProjectDocuments(project.id, documents)) {
        projectMessage.textContent = `${projectDocument.name} a été retiré du projet.`;
      } else {
        renderProjectDocuments();
      }
    });
    item.append(label, removeButton);
    projectDocumentList.append(item);
  }
}

async function saveProjectDocuments(projectId, documents) {
  const updatedProjects = savedProjects.map((project) =>
    project.id === projectId
      ? { ...project, documents, updatedAt: new Date().toISOString() }
      : project
  );
  if (!(await persistProjects(updatedProjects))) {
    return false;
  }
  if (selectedProjectId === projectId) {
    renderProjectDocuments();
  }
  return true;
}

document.querySelector("#project-add-documents").addEventListener("click", async () => {
  const project = savedProjects.find((item) => item.id === selectedProjectId);
  if (!project) {
    projectMessage.textContent = "Sélectionnez un projet avant d’ajouter des documents.";
    return;
  }
  try {
    const documents = await window.portailIA.selectProjectDocuments(project.id);
    if (documents.length === 0) {
      return;
    }
    if (
      !(await saveProjectDocuments(project.id, [...project.documents, ...documents]))
    ) {
      return;
    }
    projectMessage.textContent =
      `${documents.length} document(s) ajouté(s). Cochez ceux à inclure dans le contexte.`;
  } catch (error) {
    projectMessage.textContent =
      error && typeof error.message === "string"
        ? error.message
        : "Impossible d’ajouter les documents sélectionnés.";
  }
});

async function persistPromptTemplates(templates) {
  try {
    savedPromptTemplates = await window.portailIA.savePromptTemplates(templates);
    renderHomeDashboard();
    return true;
  } catch {
    promptMessage.textContent = "Impossible d’enregistrer les modèles sur cet appareil.";
    return false;
  }
}

function renderPromptTemplateOptions() {
  const selectedId = projectPromptTemplate.value;
  projectPromptTemplate.replaceChildren(new Option("Choisir un modèle…", ""));
  for (const template of savedPromptTemplates) {
    const option = document.createElement("option");
    option.value = template.id;
    option.textContent = template.name;
    projectPromptTemplate.append(option);
  }
  projectPromptTemplate.value = savedPromptTemplates.some((item) => item.id === selectedId)
    ? selectedId
    : "";
}

function renderPromptLibrary() {
  promptList.replaceChildren();
  promptCount.textContent = `${savedPromptTemplates.length} modèles`;
  if (savedPromptTemplates.length === 0) {
    const empty = document.createElement("p");
    empty.className = "prompt-list-empty";
    empty.textContent = "Aucun modèle enregistré.";
    promptList.append(empty);
  } else {
    for (const template of savedPromptTemplates) {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "prompt-template-item";
      button.textContent = template.name;
      button.setAttribute("aria-pressed", String(template.id === selectedPromptTemplateId));
      button.addEventListener("click", () => {
        if (template.id === selectedPromptTemplateId) {
          return;
        }
        if (
          hasUnsavedPromptChanges() &&
          !window.confirm("Abandonner les modifications non enregistrées du modèle ?")
        ) {
          return;
        }
        selectedPromptTemplateId = template.id;
        promptEditorOpen = true;
        promptMessage.textContent = "";
        renderPromptLibrary();
      });
      promptList.append(button);
    }
  }

  renderPromptTemplateOptions();
  promptEmpty.hidden = promptEditorOpen;
  promptEditor.hidden = !promptEditorOpen;
  if (!promptEditorOpen) {
    return;
  }
  const selectedTemplate = savedPromptTemplates.find(
    (template) => template.id === selectedPromptTemplateId
  );
  promptNameInput.value = selectedTemplate?.name || "";
  promptContentInput.value = selectedTemplate?.content || "";
  document.querySelector("#prompt-delete").hidden = !selectedTemplate;
}

function hasUnsavedPromptChanges() {
  if (!promptEditorOpen) {
    return false;
  }
  const selectedTemplate = savedPromptTemplates.find(
    (template) => template.id === selectedPromptTemplateId
  );
  return selectedTemplate
    ? selectedTemplate.name !== promptNameInput.value ||
        selectedTemplate.content !== promptContentInput.value
    : Boolean(promptNameInput.value || promptContentInput.value);
}

function resolvePromptTemplate(content) {
  const project = savedProjects.find((item) => item.id === selectedProjectId);
  const values = {
    projet: projectNameInput.value.trim(),
    categorie: projectCategoryInput.value.trim(),
    objectif: projectPurposeInput.value.trim(),
    contexte: projectInstructionsInput.value.trim(),
    notes: projectNotesInput.value.trim(),
    documents: project ? getIncludedProjectDocuments(project) : ""
  };
  const placeholderPattern =
    /\{\{\s*(projet|categorie|objectif|contexte|notes|documents)\s*\}\}/gi;
  let resolvedLength = content.length;
  for (const match of content.matchAll(placeholderPattern)) {
    resolvedLength += values[match[1].toLowerCase()].length - match[0].length;
    if (resolvedLength > MAX_CLIPBOARD_LENGTH) {
      throw new Error(
        "Le prompt dépasse 130 000 caractères une fois les variables remplacées."
      );
    }
  }
  return content.replace(
    placeholderPattern,
    (_match, key) => values[key.toLowerCase()]
  );
}

async function previewProjectContent(kind) {
  const project = savedProjects.find((item) => item.id === selectedProjectId);
  if (!project) {
    projectAiMessage.textContent = "Sélectionnez un projet avant de préparer son contenu.";
    return;
  }

  const includeContext = kind === "context" || kind === "context-prompt";
  const includePrompt = kind === "prompt" || kind === "context-prompt";
  let prompt = "";
  if (includePrompt) {
    const template = savedPromptTemplates.find(
      (item) => item.id === projectPromptTemplate.value
    );
    if (!template) {
      projectAiMessage.textContent = "Choisissez un modèle de prompt.";
      return;
    }
    try {
      prompt = resolvePromptTemplate(template.content);
    } catch (error) {
      projectAiMessage.textContent =
        error && typeof error.message === "string"
          ? error.message
          : "Le prompt ne peut pas être prévisualisé.";
      return;
    }
  }
  const context = includeContext ? getProjectContext() : "";
  pendingShareText = [context, prompt].filter(Boolean).join("\n\n");
  if (!pendingShareText) {
    projectAiMessage.textContent = "Ajoutez du contexte ou choisissez un modèle avant de continuer.";
    return;
  }

  sharePreview.value = pendingShareText;
  sharePreview.hidden = false;
  copyPreviewButton.disabled = false;
  sharePreviewLength.textContent = `${pendingShareText.length.toLocaleString("fr-FR")} caractères`;
  const includedNames = project.documents
    .filter((document) => document.included)
    .map((document) => document.name);
  const modeName = {
    context: "Contexte",
    prompt: "Prompt",
    "context-prompt": "Contexte et prompt"
  }[kind];
  sharePreviewInfo.textContent =
    `${modeName} prévisualisé localement. Rien n’est encore copié ni transmis.` +
    (includedNames.length ? ` Documents inclus : ${includedNames.join(", ")}.` : "");
  projectAiMessage.textContent = "";
  await recordProjectActivity("context-previewed", project, modeName);
}

function invalidateSharePreview() {
  if (!pendingShareText) {
    return;
  }
  pendingShareText = null;
  sharePreview.value = "";
  sharePreview.hidden = true;
  sharePreviewLength.textContent = "";
  copyPreviewButton.disabled = true;
  sharePreviewInfo.textContent =
    "Le projet a changé. Prévisualisez à nouveau le contenu avant de le copier.";
}

async function copyPreviewToClipboard() {
  if (!pendingShareText) {
    projectAiMessage.textContent = "Prévisualisez le contenu avant de le copier.";
    return;
  }
  const text = pendingShareText;
  const copied = await copyTextWithFeedback(
    text,
    "Le texte prévisualisé a été copié. Collez-le vous-même dans l’IA ; rien n’a été transmis."
  );
  if (copied) {
    const project = savedProjects.find((item) => item.id === selectedProjectId);
    if (project) {
      await recordProjectActivity("content-copied", project, `${text.length} caractères`);
    }
  }
}

async function copyTextWithFeedback(text, successMessage) {
  if (text.length > MAX_CLIPBOARD_LENGTH) {
    clipboardFallback.value = "";
    clipboardFallback.hidden = true;
    projectAiMessage.textContent =
      "Le contexte dépasse 130 000 caractères. Décochez des documents avant de le copier.";
    return false;
  }
  try {
    const result = await window.portailIA.copyText(text);
    if (result.copied) {
      clipboardFallback.value = "";
      clipboardFallback.hidden = true;
      projectAiMessage.textContent = successMessage;
      return true;
    }
    if (result.manualCopyRequired) {
      clipboardFallback.value = text;
      clipboardFallback.hidden = false;
      clipboardFallback.focus();
      clipboardFallback.select();
      projectAiMessage.textContent =
        "La copie automatique est bloquée dans ce navigateur. Le texte est sélectionné ci-dessus : utilisez Ctrl+C.";
      return false;
    }
    throw new Error("Clipboard copy did not complete.");
  } catch {
    clipboardFallback.value = "";
    clipboardFallback.hidden = true;
    projectAiMessage.textContent = "Impossible de copier le texte dans le presse-papiers.";
    return false;
  }
}

document.querySelector("#prompt-new").addEventListener("click", () => {
  if (
    hasUnsavedPromptChanges() &&
    !window.confirm("Abandonner les modifications non enregistrées du modèle ?")
  ) {
    return;
  }
  selectedPromptTemplateId = null;
  promptEditorOpen = true;
  promptNameInput.value = "";
  promptContentInput.value = "";
  promptMessage.textContent = "";
  renderPromptLibrary();
});

promptEditor.addEventListener("submit", async (event) => {
  event.preventDefault();
  if (!servicesReady) {
    promptMessage.textContent = "Les données locales ne sont pas prêtes. Réessayez dans un instant.";
    return;
  }

  const name = promptNameInput.value.trim();
  const content = promptContentInput.value.trim();
  if (!name || !content) {
    promptMessage.textContent = "Indiquez un nom et le contenu du modèle.";
    return;
  }
  if (
    savedPromptTemplates.some(
      (template) =>
        template.id !== selectedPromptTemplateId &&
        normalizeName(template.name) === normalizeName(name)
    )
  ) {
    promptMessage.textContent = "Un modèle porte déjà ce nom.";
    return;
  }

  const template = {
    id: selectedPromptTemplateId || crypto.randomUUID(),
    name,
    content
  };
  const updatedTemplates = selectedPromptTemplateId
    ? savedPromptTemplates.map((item) =>
        item.id === selectedPromptTemplateId ? template : item
      )
    : [...savedPromptTemplates, template];
  if (!(await persistPromptTemplates(updatedTemplates))) {
    return;
  }
  selectedPromptTemplateId = template.id;
  promptEditorOpen = true;
  promptMessage.textContent = "Le modèle a été enregistré sur cet appareil.";
  renderPromptLibrary();
});

document.querySelector("#prompt-delete").addEventListener("click", async () => {
  const template = savedPromptTemplates.find(
    (item) => item.id === selectedPromptTemplateId
  );
  if (!template || !window.confirm(`Supprimer le modèle « ${template.name} » ?`)) {
    return;
  }
  const remaining = savedPromptTemplates.filter((item) => item.id !== template.id);
  if (!(await persistPromptTemplates(remaining))) {
    return;
  }
  selectedPromptTemplateId = null;
  promptEditorOpen = false;
  promptMessage.textContent = `${template.name} a été supprimé.`;
  renderPromptLibrary();
});

document.querySelector("#project-preview-prompt").addEventListener("click", async () => {
  await previewProjectContent("prompt");
});

document
  .querySelector("#project-preview-context-prompt")
  .addEventListener("click", async () => {
    await previewProjectContent("context-prompt");
  });

document
  .querySelector("#project-preview-context")
  .addEventListener("click", async () => {
    await previewProjectContent("context");
  });

copyPreviewButton.addEventListener("click", () => {
  void copyPreviewToClipboard();
});

for (const input of [
  projectNameInput,
  projectCategoryInput,
  projectPurposeInput,
  projectInstructionsInput,
  projectNotesInput,
  projectPromptTemplate
]) {
  input.addEventListener("input", invalidateSharePreview);
  input.addEventListener("change", invalidateSharePreview);
}

projectSearch.addEventListener("input", renderProjectList);
projectFilter.addEventListener("change", renderProjectList);

projectCreateForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  if (!servicesReady) {
    projectMessage.textContent = "Les données locales ne sont pas prêtes. Réessayez dans un instant.";
    return;
  }
  if (
    hasUnsavedProjectChanges() &&
    !window.confirm("Abandonner les modifications non enregistrées avant de créer un projet ?")
  ) {
    return;
  }

  const name = newProjectName.value.trim();
  if (!name) {
    projectMessage.textContent = "Saisissez un nom pour le projet.";
    return;
  }
  if (savedProjects.some((project) => normalizeName(project.name) === normalizeName(name))) {
    projectMessage.textContent = "Un projet porte déjà ce nom.";
    return;
  }

  const now = new Date().toISOString();
  const project = {
    id: crypto.randomUUID(),
    name,
    category: "",
    archived: false,
    documents: [],
    purpose: "",
    instructions: "",
    notes: "",
    assistantProviderId: "",
    promptTemplateId: "",
    createdAt: now,
    updatedAt: now,
    lastOpenedAt: now
  };
  if (!(await persistProjects([...savedProjects, project]))) {
    return;
  }
  selectedProjectId = project.id;
  newProjectName.value = "";
  projectSearch.value = "";
  projectFilter.value = "active";
  projectMessage.textContent = `${project.name} a été créé sur cet appareil.`;
  renderProjects();
  await recordProjectActivity("project-created", project);
});

async function saveSelectedProject(archivedStatus) {
  const selectedProject = savedProjects.find((project) => project.id === selectedProjectId);
  if (!selectedProject) {
    return;
  }

  const name = projectNameInput.value.trim();
  if (!name) {
    projectMessage.textContent = "Le nom du projet ne peut pas être vide.";
    return;
  }
  const category = projectCategoryInput.value.trim();
  if (
    savedProjects.some(
      (project) =>
        project.id !== selectedProjectId &&
        normalizeName(project.name) === normalizeName(name)
    )
  ) {
    projectMessage.textContent = "Un autre projet porte déjà ce nom.";
    return;
  }

  const updatedProjects = savedProjects.map((project) =>
    project.id === selectedProjectId
      ? {
          ...project,
          name,
          category,
          archived:
            typeof archivedStatus === "boolean" ? archivedStatus : selectedProject.archived,
          purpose: projectPurposeInput.value.trim(),
          instructions: projectInstructionsInput.value.trim(),
          notes: projectNotesInput.value.trim(),
          assistantProviderId: projectProvider.value,
          promptTemplateId: savedPromptTemplates.some(
            (template) => template.id === projectPromptTemplate.value
          )
            ? projectPromptTemplate.value
            : "",
          updatedAt: new Date().toISOString()
        }
      : project
  );
  if (!(await persistProjects(updatedProjects))) {
    return;
  }
  if (typeof archivedStatus === "boolean" && archivedStatus !== selectedProject.archived) {
    projectFilter.value = archivedStatus ? "archived" : "active";
    projectMessage.textContent = archivedStatus
      ? "Le projet a été archivé et peut être restauré à tout moment."
      : "Le projet a été restauré.";
  } else {
    projectMessage.textContent = "Le projet a été enregistré sur cet appareil.";
  }
  renderProjects();
}

projectEditor.addEventListener("submit", async (event) => {
  event.preventDefault();
  await saveSelectedProject();
});

projectImportButton.addEventListener("click", async () => {
  if (!servicesReady) {
    projectMessage.textContent = "Les données locales ne sont pas prêtes. Réessayez dans un instant.";
    return;
  }
  if (
    hasUnsavedProjectChanges() &&
    !window.confirm("Abandonner les modifications non enregistrées avant d’importer un projet ?")
  ) {
    return;
  }

  try {
    const imported = await window.portailIA.importProject();
    if (!imported) {
      return;
    }
    if (savedProjects.length >= 100) {
      throw new Error("Un maximum de 100 projets peut être conservé sur cet appareil.");
    }

    const baseName = imported.name;
    let name = baseName;
    let suffixNumber = 1;
    while (
      savedProjects.some(
        (project) => normalizeName(project.name) === normalizeName(name)
      )
    ) {
      suffixNumber += 1;
      const suffix = suffixNumber === 2 ? " (importé)" : ` (importé ${suffixNumber - 1})`;
      name = `${baseName.slice(0, 60 - suffix.length)}${suffix}`;
    }

    const project = {
      ...imported,
      id: crypto.randomUUID(),
      name,
      documents: imported.documents.map((document) => ({
        ...document,
        id: crypto.randomUUID()
      }))
    };
    if (!(await persistProjects([...savedProjects, project]))) {
      return;
    }
    selectedProjectId = project.id;
    projectSearch.value = "";
    projectFilter.value = "all";
    projectMessage.textContent =
      name === baseName
        ? `« ${name} » a été importé sur cet appareil.`
        : `Le projet a été importé sous le nom « ${name} » pour éviter un doublon.`;
    renderProjects();
  } catch (error) {
    projectMessage.textContent =
      error && typeof error.message === "string"
        ? error.message
        : "Impossible d’importer ce projet.";
  }
});

projectExportButton.addEventListener("click", async () => {
  const project = savedProjects.find((item) => item.id === selectedProjectId);
  if (!project) {
    projectMessage.textContent = "Sélectionnez un projet à exporter.";
    return;
  }
  if (hasUnsavedProjectChanges()) {
    projectMessage.textContent = "Enregistrez les modifications avant d’exporter le projet.";
    return;
  }

  try {
    const result = await window.portailIA.exportProject(project.id);
    if (result.exported) {
      projectMessage.textContent =
        "Projet exporté. Le fichier contient ses notes et documents, mais aucune connexion aux IA.";
    }
  } catch (error) {
    projectMessage.textContent =
      error && typeof error.message === "string"
        ? error.message
        : "Impossible d’exporter ce projet.";
  }
});

document.querySelector("#project-archive").addEventListener("click", async () => {
  await saveSelectedProject(true);
});

document.querySelector("#project-restore").addEventListener("click", async () => {
  await saveSelectedProject(false);
});

document.querySelector("#project-delete").addEventListener("click", async () => {
  const project = savedProjects.find((item) => item.id === selectedProjectId);
  if (!project || !window.confirm(`Supprimer le projet « ${project.name} » et ses notes ?`)) {
    return;
  }

  const remaining = savedProjects.filter((item) => item.id !== selectedProjectId);
  if (!(await persistProjects(remaining))) {
    return;
  }
  selectedProjectId = null;
  projectMessage.textContent = `${project.name} a été supprimé de cet appareil.`;
  renderProjects();
});

document.querySelector("#project-open-ai").addEventListener("click", async () => {
  const providerId = projectProvider.value;
  const provider = providerCatalog.find((item) => item.id === providerId);
  if (!provider) {
    projectAiMessage.textContent = "Choisissez une IA dans la liste.";
    return;
  }
  try {
    await window.portailIA.openProvider(provider.id);
    projectAiMessage.textContent =
      `${provider.name} est ouvert. Collez le contexte vous-même ; il n’a pas été transmis.`;
    const project = savedProjects.find((item) => item.id === selectedProjectId);
    if (project) {
      await recordProjectActivity("assistant-opened", project, provider.name);
    }
  } catch {
    projectAiMessage.textContent = `Impossible d’ouvrir ${provider.name}.`;
  }
});

document.querySelector("#project-open-browser").addEventListener("click", async () => {
  const providerId = projectProvider.value;
  const provider = providerCatalog.find((item) => item.id === providerId);
  if (!provider) {
    projectAiMessage.textContent = "Choisissez une IA dans la liste.";
    return;
  }
  try {
    await window.portailIA.openProviderBrowser(provider.id);
    projectAiMessage.textContent =
      `${provider.name} est ouvert dans le navigateur. Collez le contexte vous-même ; il n’a pas été transmis.`;
    const project = savedProjects.find((item) => item.id === selectedProjectId);
    if (project) {
      await recordProjectActivity("assistant-opened", project, provider.name);
    }
  } catch {
    projectAiMessage.textContent = `Impossible d’ouvrir ${provider.name} dans le navigateur.`;
  }
});

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  if (!servicesReady) {
    message.textContent = "Les données locales ne sont pas prêtes. Réessayez dans un instant.";
    return;
  }
  const name = nameInput.value.trim();
  const enteredUrl = urlInput.value.trim();
  const provider = findProvider(name);

  if (provider) {
    const alreadyAdded = savedServices.some((service) => service.providerId === provider.id);
    if (alreadyAdded) {
      message.textContent = `${provider.name} est déjà dans votre portail.`;
      return;
    }

    if (enteredUrl) {
      let customUrl;
      try {
        customUrl = new URL(enteredUrl);
      } catch {
        message.textContent = "Veuillez saisir une adresse web valide en HTTPS.";
        return;
      }

      if (!isSafeServiceUrl(customUrl.href) || customUrl.origin !== new URL(provider.url).origin) {
        message.textContent = `Pour ${provider.name}, laissez l’adresse vide ou utilisez son site officiel.`;
        return;
      }
    }

    const services = [...savedServices];
    services.push({
      id: crypto.randomUUID(),
      providerId: provider.id,
      name: provider.name,
      url: provider.url,
      description: "Site officiel",
      initials: provider.name.slice(0, 1).toUpperCase()
    });
    if (!(await persistServices(services))) {
      return;
    }
    form.reset();
    message.textContent = `${provider.name} a été ajouté à votre portail.`;
    renderServices();
    if (window.portailIA.isWebPreview) {
      appMessage.textContent = `${provider.name} est ajouté. « Ouvrir » lancera son site dans un nouvel onglet.`;
      return;
    }
    await configureDesktopApp(provider);
    return;
  }

  if (!enteredUrl) {
    message.textContent = "Cette IA n’est pas dans le catalogue. Ajoutez son adresse HTTPS officielle.";
    return;
  }

  let url;
  try {
    url = new URL(enteredUrl);
  } catch {
    message.textContent = "Veuillez saisir une adresse web valide en HTTPS.";
    return;
  }

  if (!isSafeServiceUrl(url.href)) {
    message.textContent = "Utilisez une adresse HTTPS sans mot de passe ni paramètre de connexion.";
    return;
  }

  const services = [...savedServices];
  services.push({
    id: crypto.randomUUID(),
    name,
    url: url.href,
    description: "Votre accès rapide",
    initials: name.slice(0, 1).toUpperCase()
  });
  if (!(await persistServices(services))) {
    return;
  }
  form.reset();
  message.textContent = `${name} a été ajouté. Ce lien s’ouvrira dans votre navigateur; aucun installateur officiel n’est associé.`;
  renderServices();
});

window.portailIA
  .getProviders()
  .then(async (providers) => {
    initializeProviders(providers);
    const [
      services,
      installedProviders,
      projects,
      promptTemplates,
      appearance,
      activity,
      customJourneys
    ] = await Promise.all([
      window.portailIA.getServices(),
      window.portailIA.getDesktopProviders(),
      window.portailIA.getProjects(),
      window.portailIA.getPromptTemplates(),
      window.portailIA.getAppearance(),
      window.portailIA.getActivity(),
      window.portailIA.getCustomJourneys()
    ]);
    savedServices = services;
    desktopProviders = new Set(installedProviders);
    savedProjects = projects;
    savedPromptTemplates = promptTemplates;
    savedActivity = activity;
    savedCustomJourneys = customJourneys;
    applyAppearance(appearance);
    selectedProjectId = savedProjects
      .filter((project) => !project.archived)
      .sort(
        (left, right) =>
          Date.parse(right.lastOpenedAt || right.updatedAt) -
          Date.parse(left.lastOpenedAt || left.updatedAt)
      )[0]?.id || null;
    servicesReady = true;
    addButton.disabled = false;
    renderServices();
    renderAssistantRecommendations();
    renderGuidedJourneys();
    renderHomeDashboard();
    renderPromptLibrary();
    renderProjects();
  })
  .catch(() => {
    appMessage.textContent = "Impossible de charger le catalogue ou les données locales.";
    projectMessage.textContent = "Vérifiez les données locales de l’application puis réessayez.";
  });
