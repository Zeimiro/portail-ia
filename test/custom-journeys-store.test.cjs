const assert = require("node:assert/strict");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const test = require("node:test");
const { createCustomJourneysStore } = require("../custom-journeys-store.cjs");

function makeJourney(overrides = {}) {
  return {
    id: "journey-one",
    title: "Planifier un voyage",
    category: "Personnel",
    description: "Préparer un séjour étape par étape.",
    purpose: "Organiser un séjour selon mon budget et mes envies.",
    instructions: "Demander les dates, le budget et les préférences.",
    promptName: "Préparer un voyage",
    prompt: "Aide-moi à planifier un voyage avec les informations fournies.",
    recommendationTask: "ideation",
    preferredProviderId: "claude",
    createdAt: "2026-12-14T10:00:00.000Z",
    ...overrides
  };
}

test("keeps custom guided journeys after recreating the store", () => {
  const directory = fs.mkdtempSync(path.join(os.tmpdir(), "portail-ia-custom-journeys-"));
  const file = path.join(directory, "journeys.json");

  try {
    createCustomJourneysStore(file).save([makeJourney()]);
    assert.deepEqual(createCustomJourneysStore(file).read(), [makeJourney()]);
  } finally {
    fs.rmSync(directory, { recursive: true, force: true });
  }
});

test("rejects incomplete or oversized custom journeys", () => {
  const directory = fs.mkdtempSync(path.join(os.tmpdir(), "portail-ia-custom-journeys-"));
  const store = createCustomJourneysStore(path.join(directory, "journeys.json"));

  try {
    assert.throws(() => store.save([makeJourney({ recommendationTask: "unknown" })]));
    assert.throws(() => store.save([makeJourney({ prompt: "" })]));
    assert.throws(() => store.save([makeJourney({ title: "x".repeat(61) })]));
    assert.deepEqual(store.read(), []);
  } finally {
    fs.rmSync(directory, { recursive: true, force: true });
  }
});
