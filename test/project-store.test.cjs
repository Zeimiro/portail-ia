const assert = require("node:assert/strict");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const test = require("node:test");
const { createProjectStore } = require("../project-store.cjs");

function makeProject(overrides = {}) {
  const timestamp = "2026-12-07T10:00:00.000Z";
  return {
    id: "project-one",
    name: "Mon projet",
    category: "Travail",
    archived: false,
    purpose: "Préparer le lancement",
    instructions: "Répondre en français.",
    notes: "À revoir vendredi.",
    documents: [
      {
        id: "brief",
        name: "brief.txt",
        content: "Contenu du brief",
        included: false
      }
    ],
    assistantProviderId: "",
    promptTemplateId: "",
    createdAt: timestamp,
    updatedAt: timestamp,
    lastOpenedAt: timestamp,
    ...overrides
  };
}

test("keeps local projects after recreating the store", () => {
  const directory = fs.mkdtempSync(path.join(os.tmpdir(), "portail-ia-projects-"));
  const projectsFile = path.join(directory, "projects.json");

  try {
    const firstRun = createProjectStore(projectsFile);
    assert.deepEqual(firstRun.read(), []);
    firstRun.save([makeProject()]);

    const afterRestart = createProjectStore(projectsFile);
    assert.deepEqual(afterRestart.read(), [makeProject()]);
  } finally {
    fs.rmSync(directory, { recursive: true, force: true });
  }
});

test("migrates projects saved before categories and archiving existed", () => {
  const directory = fs.mkdtempSync(path.join(os.tmpdir(), "portail-ia-projects-"));
  const projectsFile = path.join(directory, "projects.json");
  const legacyProject = makeProject();
  delete legacyProject.category;
  delete legacyProject.archived;
  delete legacyProject.documents;
  delete legacyProject.assistantProviderId;
  delete legacyProject.promptTemplateId;
  delete legacyProject.lastOpenedAt;

  try {
    fs.writeFileSync(projectsFile, JSON.stringify([legacyProject]), "utf8");
    assert.deepEqual(createProjectStore(projectsFile).read(), [
      {
        ...legacyProject,
        category: "",
        archived: false,
        documents: [],
        assistantProviderId: "",
        promptTemplateId: "",
        lastOpenedAt: legacyProject.updatedAt
      }
    ]);
  } finally {
    fs.rmSync(directory, { recursive: true, force: true });
  }
});

test("rejects duplicate IDs and project fields over their limits", () => {
  const directory = fs.mkdtempSync(path.join(os.tmpdir(), "portail-ia-projects-"));
  const store = createProjectStore(path.join(directory, "projects.json"));

  try {
    assert.throws(() => store.save([makeProject(), makeProject()]));
    assert.throws(() => store.save([makeProject({ notes: "x".repeat(12001) })]));
    assert.throws(() => store.save([makeProject({ archived: "yes" })]));
    assert.throws(() =>
      store.save([
        makeProject({
          documents: [{ id: "unsafe", name: "..\\brief.txt", content: "x", included: false }]
        })
      ])
    );
    assert.deepEqual(store.read(), []);
  } finally {
    fs.rmSync(directory, { recursive: true, force: true });
  }
});

test("rejects aggregate project documents beyond the local storage limit", () => {
  const directory = fs.mkdtempSync(path.join(os.tmpdir(), "portail-ia-projects-"));
  const store = createProjectStore(path.join(directory, "projects.json"));
  const projects = Array.from({ length: 11 }, (_, index) =>
    makeProject({
      id: `project-${index}`,
      documents: [
        {
          id: `document-${index}`,
          name: `document-${index}.txt`,
          content: "x".repeat(100000),
          included: false
        }
      ]
    })
  );

  try {
    assert.throws(() => store.save(projects), /storage limit/);
    assert.deepEqual(store.read(), []);
  } finally {
    fs.rmSync(directory, { recursive: true, force: true });
  }
});
