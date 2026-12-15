const fs = require("node:fs");
const path = require("node:path");

const MAX_JOURNEYS = 20;
const LIMITS = Object.freeze({
  title: 60,
  category: 40,
  description: 240,
  purpose: 500,
  instructions: 6000,
  promptName: 60,
  prompt: 5000,
  preferredProviderId: 80
});
const RECOMMENDATION_TASKS = new Set([
  "writing",
  "research",
  "coding",
  "learning",
  "analysis",
  "ideation"
]);

function isValidJourney(journey) {
  return Boolean(
    journey &&
      typeof journey.id === "string" &&
      journey.id.length > 0 &&
      Object.entries(LIMITS).every(
        ([field, limit]) =>
          typeof journey[field] === "string" &&
          journey[field].length <= limit &&
          (field !== "title" &&
          field !== "purpose" &&
          field !== "promptName" &&
          field !== "prompt"
            ? true
            : journey[field].trim().length > 0)
      ) &&
      RECOMMENDATION_TASKS.has(journey.recommendationTask) &&
      typeof journey.createdAt === "string" &&
      Number.isFinite(Date.parse(journey.createdAt))
  );
}

function validateJourneys(journeys) {
  if (
    !Array.isArray(journeys) ||
    journeys.length > MAX_JOURNEYS ||
    journeys.some((journey) => !isValidJourney(journey)) ||
    new Set(journeys.map((journey) => journey.id)).size !== journeys.length
  ) {
    throw new Error("The custom guided journeys are invalid.");
  }
}

function createCustomJourneysStore(journeysFile) {
  function read() {
    let journeys;
    try {
      journeys = JSON.parse(fs.readFileSync(journeysFile, "utf8"));
    } catch (error) {
      if (error.code === "ENOENT") {
        return [];
      }
      throw error;
    }
    validateJourneys(journeys);
    return journeys;
  }

  function save(journeys) {
    validateJourneys(journeys);
    fs.mkdirSync(path.dirname(journeysFile), { recursive: true });
    const temporaryFile = `${journeysFile}.tmp`;
    fs.writeFileSync(temporaryFile, JSON.stringify(journeys, null, 2), "utf8");
    fs.renameSync(temporaryFile, journeysFile);
    return journeys;
  }

  return { read, save };
}

module.exports = { createCustomJourneysStore, validateJourneys };
