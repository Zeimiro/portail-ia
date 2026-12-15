const assert = require("node:assert/strict");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const test = require("node:test");
const { createPromptTemplatesStore } = require("../prompt-templates-store.cjs");

const expectedTemplates = [
  {
    id: "client-reply",
    name: "Réponse client",
    content: "Pour {{projet}}, rédige une réponse courte en français."
  }
];

test("keeps local prompt templates after recreating the store", () => {
  const directory = fs.mkdtempSync(path.join(os.tmpdir(), "portail-ia-prompts-"));
  const templatesFile = path.join(directory, "prompt-templates.json");

  try {
    const firstRun = createPromptTemplatesStore(templatesFile);
    assert.deepEqual(firstRun.read(), []);
    firstRun.save(expectedTemplates);

    const afterRestart = createPromptTemplatesStore(templatesFile);
    assert.deepEqual(afterRestart.read(), expectedTemplates);
  } finally {
    fs.rmSync(directory, { recursive: true, force: true });
  }
});

test("rejects duplicate IDs, empty prompts, and content over the limit", () => {
  const directory = fs.mkdtempSync(path.join(os.tmpdir(), "portail-ia-prompts-"));
  const store = createPromptTemplatesStore(path.join(directory, "prompt-templates.json"));

  try {
    assert.throws(() => store.save([...expectedTemplates, ...expectedTemplates]));
    assert.throws(() =>
      store.save([{ id: "empty", name: "Vide", content: "  " }])
    );
    assert.throws(() =>
      store.save([{ id: "long", name: "Trop long", content: "x".repeat(5001) }])
    );
    assert.deepEqual(store.read(), []);
  } finally {
    fs.rmSync(directory, { recursive: true, force: true });
  }
});
