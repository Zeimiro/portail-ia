const assert = require("node:assert/strict");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const test = require("node:test");
const { validateProjects } = require("../project-store.cjs");
const { createPromptTemplatesStore } = require("../prompt-templates-store.cjs");
const { getGuidedJourneys, getGuidedJourney } = require("../guided-journeys.js");

test("provides complete project and prompt starters within storage limits", () => {
  const directory = fs.mkdtempSync(path.join(os.tmpdir(), "portail-ia-guided-"));
  const templateStore = createPromptTemplatesStore(path.join(directory, "prompts.json"));
  const now = new Date().toISOString();
  try {
    for (const journey of getGuidedJourneys()) {
      assert.ok(journey.project.name);
      assert.ok(journey.project.purpose);
      assert.ok(journey.project.instructions);
      assert.ok(journey.promptName);
      assert.ok(journey.prompt);

      validateProjects([
        {
          id: `project-${journey.id}`,
          ...journey.project,
          archived: false,
          notes: "",
          documents: [],
          createdAt: now,
          updatedAt: now,
          assistantProviderId: "",
          promptTemplateId: "",
          lastOpenedAt: now
        }
      ]);
      templateStore.save([
        ...templateStore.read(),
        { id: `template-${journey.id}`, name: journey.promptName, content: journey.prompt }
      ]);
    }
  } finally {
    fs.rmSync(directory, { recursive: true, force: true });
  }
});

test("returns only known guided journeys", () => {
  assert.equal(getGuidedJourneys().length, 3);
  assert.equal(getGuidedJourney("interview").title, "Préparer un entretien");
  assert.equal(getGuidedJourney("unknown"), null);
});
