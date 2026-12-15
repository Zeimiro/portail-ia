const assert = require("node:assert/strict");
const test = require("node:test");
const {
  MAX_IMPORT_BYTES,
  parseProject,
  serializeProject
} = require("../project-transfer.js");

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

test("round-trips only project content, never device credentials or settings", () => {
  const project = {
    ...makeProject(),
    providerSessions: { claude: "private-session" },
    desktopApps: { claude: "C:\\private\\Claude.exe" },
    documents: [
      {
        ...makeProject().documents[0],
        loginToken: "private-token"
      }
    ]
  };

  const exported = serializeProject(project);
  assert.equal(exported.includes("private-session"), false);
  assert.equal(exported.includes("private-token"), false);
  assert.equal(exported.includes("Claude.exe"), false);
  assert.deepEqual(parseProject(exported), makeProject());
});

test("ignores extra fields in an imported project file", () => {
  const payload = {
    format: "portail-ia-project",
    version: 1,
    project: {
      ...makeProject(),
      sessions: { claude: "private-session" },
      documents: [
        {
          ...makeProject().documents[0],
          credentials: "private-token"
        }
      ]
    }
  };

  assert.deepEqual(parseProject(JSON.stringify(payload)), makeProject());
});

test("rejects incompatible and oversized import files", () => {
  assert.throws(
    () => parseProject(JSON.stringify({ format: "other", version: 1, project: makeProject() })),
    /compatible/
  );
  assert.throws(() => parseProject("x".repeat(MAX_IMPORT_BYTES + 1)), /taille maximale/);
});
