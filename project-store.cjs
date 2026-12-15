const fs = require("node:fs");
const path = require("node:path");

const LIMITS = Object.freeze({
  name: 60,
  category: 40,
  purpose: 500,
  instructions: 6000,
  notes: 12000,
  assistantProviderId: 80,
  promptTemplateId: 80
});
const MAX_PROJECTS = 100;
const MAX_DOCUMENTS_PER_PROJECT = 10;
const MAX_DOCUMENT_CONTENT = 100000;
const MAX_DOCUMENT_CONTENT_TOTAL = 1000000;

function isValidDocument(document) {
  return Boolean(
    document &&
      typeof document.id === "string" &&
      document.id.length > 0 &&
      typeof document.name === "string" &&
      document.name.trim().length > 0 &&
      document.name.length <= 255 &&
      !/[\\/:]/.test(document.name) &&
      typeof document.content === "string" &&
      document.content.length > 0 &&
      document.content.length <= MAX_DOCUMENT_CONTENT &&
      typeof document.included === "boolean"
  );
}

function isValidProject(project) {
  return Boolean(
    project &&
      typeof project.id === "string" &&
      project.id.length > 0 &&
      typeof project.name === "string" &&
      project.name.trim().length > 0 &&
      project.name.length <= LIMITS.name &&
      typeof project.category === "string" &&
      project.category.length <= LIMITS.category &&
      typeof project.archived === "boolean" &&
      typeof project.purpose === "string" &&
      project.purpose.length <= LIMITS.purpose &&
      typeof project.instructions === "string" &&
      project.instructions.length <= LIMITS.instructions &&
      typeof project.notes === "string" &&
      project.notes.length <= LIMITS.notes &&
      typeof project.assistantProviderId === "string" &&
      project.assistantProviderId.length <= LIMITS.assistantProviderId &&
      typeof project.promptTemplateId === "string" &&
      project.promptTemplateId.length <= LIMITS.promptTemplateId &&
      Array.isArray(project.documents) &&
      project.documents.length <= MAX_DOCUMENTS_PER_PROJECT &&
      project.documents.every(isValidDocument) &&
      new Set(project.documents.map((document) => document.id)).size ===
        project.documents.length &&
      typeof project.createdAt === "string" &&
      Number.isFinite(Date.parse(project.createdAt)) &&
      typeof project.updatedAt === "string" &&
      Number.isFinite(Date.parse(project.updatedAt)) &&
      typeof project.lastOpenedAt === "string" &&
      Number.isFinite(Date.parse(project.lastOpenedAt))
  );
}

function validateProjects(projects) {
  if (
    !Array.isArray(projects) ||
    projects.length > MAX_PROJECTS ||
    projects.some((project) => !isValidProject(project)) ||
    new Set(projects.map((project) => project.id)).size !== projects.length
  ) {
    throw new Error("The project list contains invalid entries.");
  }
  const documentContentLength = projects.reduce(
    (total, project) =>
      total + project.documents.reduce((projectTotal, document) => projectTotal + document.content.length, 0),
    0
  );
  if (documentContentLength > MAX_DOCUMENT_CONTENT_TOTAL) {
    throw new Error("The project documents exceed the local storage limit.");
  }
}

function createProjectStore(projectsFile) {
  function read() {
    let projects;
    try {
      projects = JSON.parse(fs.readFileSync(projectsFile, "utf8"));
    } catch (error) {
      if (error.code === "ENOENT") {
        return [];
      }
      throw error;
    }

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

  function save(projects) {
    validateProjects(projects);
    fs.mkdirSync(path.dirname(projectsFile), { recursive: true });
    const temporaryFile = `${projectsFile}.tmp`;
    fs.writeFileSync(temporaryFile, JSON.stringify(projects, null, 2), "utf8");
    fs.renameSync(temporaryFile, projectsFile);
    return projects;
  }

  return { read, save };
}

module.exports = { createProjectStore, validateProjects };
