const assert = require("node:assert/strict");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const test = require("node:test");
const { createAppearanceStore } = require("../appearance-store.cjs");

test("keeps local appearance preferences after recreating the store", () => {
  const directory = fs.mkdtempSync(path.join(os.tmpdir(), "portail-ia-appearance-"));
  const settingsFile = path.join(directory, "appearance.json");

  try {
    const firstRun = createAppearanceStore(settingsFile);
    assert.deepEqual(firstRun.read(), {
      mode: "light",
      gradientStart: "#e5ddff",
      gradientEnd: "#d9edff",
      gradientStartX: 9,
      gradientStartY: 0,
      gradientEndX: 92,
      gradientEndY: 30,
      gradientStartIntensity: 65,
      gradientEndIntensity: 65
    });
    firstRun.save({
      mode: "gradient",
      gradientStart: "#ABCDEF",
      gradientEnd: "#123456",
      gradientStartX: 9,
      gradientStartY: 0,
      gradientEndX: 92,
      gradientEndY: 30,
      gradientStartIntensity: 65,
      gradientEndIntensity: 65,
      unrelatedData: "discarded"
    });
    assert.deepEqual(createAppearanceStore(settingsFile).read(), {
      mode: "gradient",
      gradientStart: "#abcdef",
      gradientEnd: "#123456",
      gradientStartX: 9,
      gradientStartY: 0,
      gradientEndX: 92,
      gradientEndY: 30,
      gradientStartIntensity: 65,
      gradientEndIntensity: 65
    });
  } finally {
    fs.rmSync(directory, { recursive: true, force: true });
  }
});

test("rejects unknown themes and invalid colors without overwriting settings", () => {
  const directory = fs.mkdtempSync(path.join(os.tmpdir(), "portail-ia-appearance-"));
  const store = createAppearanceStore(path.join(directory, "appearance.json"));
  const initial = {
    mode: "dark",
    gradientStart: "#110022",
    gradientEnd: "#334455",
    gradientStartX: 9,
    gradientStartY: 0,
    gradientEndX: 92,
    gradientEndY: 30,
    gradientStartIntensity: 65,
    gradientEndIntensity: 65
  };

  try {
    store.save(initial);
    assert.equal(store.save({ ...initial, gradientStartIntensity: 0 }).gradientStartIntensity, 0);
    assert.equal(store.save({ ...initial, gradientEndIntensity: 100 }).gradientEndIntensity, 100);
    store.save(initial);
    assert.throws(() => store.save({ ...initial, mode: "sepia" }));
    assert.throws(() => store.save({ ...initial, gradientStart: "red" }));
    assert.throws(() => store.save({ ...initial, gradientStartIntensity: 101 }));
    assert.throws(() => store.save({ ...initial, gradientEndIntensity: -1 }));
    assert.throws(() => store.save({ ...initial, gradientStartX: 101 }));
    assert.deepEqual(store.read(), initial);
  } finally {
    fs.rmSync(directory, { recursive: true, force: true });
  }
});

test("migrates saved appearance settings without an intensity value", () => {
  const directory = fs.mkdtempSync(path.join(os.tmpdir(), "portail-ia-appearance-"));
  const settingsFile = path.join(directory, "appearance.json");

  try {
    fs.writeFileSync(
      settingsFile,
      JSON.stringify({
        mode: "gradient",
        gradientStart: "#abcdef",
        gradientEnd: "#123456"
      }),
      "utf8"
    );
    assert.deepEqual(createAppearanceStore(settingsFile).read(), {
      mode: "gradient",
      gradientStart: "#abcdef",
      gradientEnd: "#123456",
      gradientStartX: 9,
      gradientStartY: 0,
      gradientEndX: 92,
      gradientEndY: 30,
      gradientStartIntensity: 65,
      gradientEndIntensity: 65
    });
  } finally {
    fs.rmSync(directory, { recursive: true, force: true });
  }
});

test("migrates the previous shared intensity to both gradient colors", () => {
  const directory = fs.mkdtempSync(path.join(os.tmpdir(), "portail-ia-appearance-"));
  const settingsFile = path.join(directory, "appearance.json");

  try {
    fs.writeFileSync(
      settingsFile,
      JSON.stringify({
        mode: "gradient",
        gradientStart: "#abcdef",
        gradientEnd: "#123456",
        intensity: 37
      }),
      "utf8"
    );
    const appearance = createAppearanceStore(settingsFile).read();
    assert.equal(appearance.gradientStartIntensity, 37);
    assert.equal(appearance.gradientEndIntensity, 37);
  } finally {
    fs.rmSync(directory, { recursive: true, force: true });
  }
});
