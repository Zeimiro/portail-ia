const assert = require("node:assert/strict");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const test = require("node:test");
const { createActivityStore } = require("../activity-store.cjs");

function makeActivity(overrides = {}) {
  return {
    id: "activity-one",
    action: "project-opened",
    projectId: "project-one",
    projectName: "Mon projet",
    createdAt: "2026-12-14T10:00:00.000Z",
    detail: "",
    ...overrides
  };
}

test("keeps local action history after recreating the store", () => {
  const directory = fs.mkdtempSync(path.join(os.tmpdir(), "portail-ia-activity-"));
  const file = path.join(directory, "activity.json");

  try {
    const firstRun = createActivityStore(file);
    firstRun.record(makeActivity());
    const afterRestart = createActivityStore(file);
    assert.deepEqual(afterRestart.read(), [makeActivity()]);
  } finally {
    fs.rmSync(directory, { recursive: true, force: true });
  }
});

test("limits history to 50 entries and rejects conversation content", () => {
  const directory = fs.mkdtempSync(path.join(os.tmpdir(), "portail-ia-activity-"));
  const store = createActivityStore(path.join(directory, "activity.json"));

  try {
    for (let index = 0; index < 51; index += 1) {
      store.record(makeActivity({ id: `activity-${index}` }));
    }
    assert.equal(store.read().length, 50);
    assert.throws(() =>
      store.record(makeActivity({ id: "invalid", action: "conversation-saved" }))
    );
    assert.throws(() =>
      store.record(makeActivity({ id: "invalid", projectName: "x".repeat(61) }))
    );
  } finally {
    fs.rmSync(directory, { recursive: true, force: true });
  }
});
