(function exposeProjectTransfer(root, factory) {
  const projectTransfer = factory();
  if (typeof module === "object" && module.exports) {
    module.exports = projectTransfer;
  } else {
    root.ProjectTransfer = projectTransfer;
  }
})(globalThis, () => {
  const FORMAT = "portail-ia-project";
  const VERSION = 1;
  const MAX_IMPORT_BYTES = 8 * 1024 * 1024;
  const PROJECT_FIELDS = [
    "id",
    "name",
    "category",
    "archived",
    "purpose",
    "instructions",
    "notes",
    "documents",
    "createdAt",
    "updatedAt"
  ];
  const DOCUMENT_FIELDS = ["id", "name", "content", "included"];

  function selectProjectFields(project) {
    if (!project || typeof project !== "object" || !Array.isArray(project.documents)) {
      throw new Error("Le fichier ne contient pas un projet Portail IA valide.");
    }

    return {
      id: project.id,
      name: project.name,
      category: project.category,
      archived: project.archived,
      purpose: project.purpose,
      instructions: project.instructions,
      notes: project.notes,
      documents: project.documents.map((document) => {
        if (!document || typeof document !== "object") {
          throw new Error("Le fichier contient un document de projet invalide.");
        }
        return Object.fromEntries(
          DOCUMENT_FIELDS.map((field) => [field, document[field]])
        );
      }),
      createdAt: project.createdAt,
      updatedAt: project.updatedAt
    };
  }

  function serializeProject(project) {
    const portableProject = selectProjectFields(project);
    if (Object.keys(portableProject).length !== PROJECT_FIELDS.length) {
      throw new Error("Impossible de préparer l’export du projet.");
    }
    return `${JSON.stringify(
      { format: FORMAT, version: VERSION, project: portableProject },
      null,
      2
    )}\n`;
  }

  function parseProject(text) {
    if (
      typeof text !== "string" ||
      new TextEncoder().encode(text).byteLength > MAX_IMPORT_BYTES
    ) {
      throw new Error("Le fichier dépasse la taille maximale autorisée.");
    }

    let data;
    try {
      data = JSON.parse(text);
    } catch {
      throw new Error("Le fichier de projet n’est pas un JSON lisible.");
    }
    if (!data || data.format !== FORMAT || data.version !== VERSION) {
      throw new Error("Ce fichier n’est pas un export de projet Portail IA compatible.");
    }
    const project = selectProjectFields(data.project);
    return {
      ...project,
      assistantProviderId: "",
      promptTemplateId: "",
      lastOpenedAt: project.updatedAt
    };
  }

  return Object.freeze({ MAX_IMPORT_BYTES, parseProject, serializeProject });
});
