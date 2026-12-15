const fs = require("node:fs");
const path = require("node:path");

const DEFAULT_APPEARANCE = Object.freeze({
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
const VALID_MODES = new Set(["light", "dark", "gradient"]);

function getAppearanceNumber(appearance, field, legacyValue, defaultValue) {
  const value = appearance[field] === undefined ? legacyValue ?? defaultValue : appearance[field];
  if (!Number.isInteger(value) || value < 0 || value > 100) {
    throw new Error("The appearance settings are invalid.");
  }
  return value;
}

function validateAppearance(appearance) {
  if (
    !appearance ||
    typeof appearance !== "object" ||
    Array.isArray(appearance) ||
    !VALID_MODES.has(appearance.mode) ||
    !/^#[0-9a-f]{6}$/i.test(appearance.gradientStart) ||
    !/^#[0-9a-f]{6}$/i.test(appearance.gradientEnd)
  ) {
    throw new Error("The appearance settings are invalid.");
  }
  const legacyIntensity =
    appearance.intensity === undefined
      ? DEFAULT_APPEARANCE.gradientStartIntensity
      : getAppearanceNumber(appearance, "intensity", undefined, 65);
  return {
    mode: appearance.mode,
    gradientStart: appearance.gradientStart.toLowerCase(),
    gradientEnd: appearance.gradientEnd.toLowerCase(),
    gradientStartX: getAppearanceNumber(
      appearance,
      "gradientStartX",
      undefined,
      DEFAULT_APPEARANCE.gradientStartX
    ),
    gradientStartY: getAppearanceNumber(
      appearance,
      "gradientStartY",
      undefined,
      DEFAULT_APPEARANCE.gradientStartY
    ),
    gradientEndX: getAppearanceNumber(
      appearance,
      "gradientEndX",
      undefined,
      DEFAULT_APPEARANCE.gradientEndX
    ),
    gradientEndY: getAppearanceNumber(
      appearance,
      "gradientEndY",
      undefined,
      DEFAULT_APPEARANCE.gradientEndY
    ),
    gradientStartIntensity: getAppearanceNumber(
      appearance,
      "gradientStartIntensity",
      legacyIntensity,
      DEFAULT_APPEARANCE.gradientStartIntensity
    ),
    gradientEndIntensity: getAppearanceNumber(
      appearance,
      "gradientEndIntensity",
      legacyIntensity,
      DEFAULT_APPEARANCE.gradientEndIntensity
    )
  };
}

function createAppearanceStore(appearanceFile) {
  function read() {
    let appearance;
    try {
      appearance = JSON.parse(fs.readFileSync(appearanceFile, "utf8"));
    } catch (error) {
      if (error.code === "ENOENT") {
        return { ...DEFAULT_APPEARANCE };
      }
      throw error;
    }
    return validateAppearance(appearance);
  }

  function save(appearance) {
    const validatedAppearance = validateAppearance(appearance);
    fs.mkdirSync(path.dirname(appearanceFile), { recursive: true });
    const temporaryFile = `${appearanceFile}.tmp`;
    fs.writeFileSync(temporaryFile, JSON.stringify(validatedAppearance, null, 2), "utf8");
    fs.renameSync(temporaryFile, appearanceFile);
    return validatedAppearance;
  }

  return { read, save };
}

module.exports = { createAppearanceStore, validateAppearance };
