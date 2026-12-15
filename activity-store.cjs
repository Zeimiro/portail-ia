const fs = require("node:fs");
const path = require("node:path");

const MAX_ACTIVITY_ITEMS = 50;
const ACTIONS = new Set([
  "project-created",
  "project-opened",
  "context-previewed",
  "content-copied",
  "assistant-opened"
]);

function validateActivity(items) {
  if (
    !Array.isArray(items) ||
    items.length > MAX_ACTIVITY_ITEMS ||
    items.some(
      (item) =>
        !item ||
        typeof item.id !== "string" ||
        !item.id ||
        !ACTIONS.has(item.action) ||
        typeof item.projectId !== "string" ||
        typeof item.projectName !== "string" ||
        item.projectName.length > 60 ||
        typeof item.createdAt !== "string" ||
        !Number.isFinite(Date.parse(item.createdAt)) ||
        typeof item.detail !== "string" ||
        item.detail.length > 80
    ) ||
    new Set(items.map((item) => item.id)).size !== items.length
  ) {
    throw new Error("The local activity history is invalid.");
  }
}

function createActivityStore(activityFile) {
  function read() {
    let items;
    try {
      items = JSON.parse(fs.readFileSync(activityFile, "utf8"));
    } catch (error) {
      if (error.code === "ENOENT") {
        return [];
      }
      throw error;
    }
    validateActivity(items);
    return items;
  }

  function save(items) {
    validateActivity(items);
    fs.mkdirSync(path.dirname(activityFile), { recursive: true });
    const temporaryFile = `${activityFile}.tmp`;
    fs.writeFileSync(temporaryFile, JSON.stringify(items, null, 2), "utf8");
    fs.renameSync(temporaryFile, activityFile);
    return items;
  }

  function record(item) {
    const items = [item, ...read()].slice(0, MAX_ACTIVITY_ITEMS);
    return save(items);
  }

  return { read, save, record };
}

module.exports = { createActivityStore, validateActivity };
