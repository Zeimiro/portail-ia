const fs = require("node:fs");
const path = require("node:path");

const LIMITS = Object.freeze({ name: 60, content: 5000 });
const MAX_TEMPLATES = 100;

function isValidTemplate(template) {
  return Boolean(
    template &&
      typeof template.id === "string" &&
      template.id.length > 0 &&
      typeof template.name === "string" &&
      template.name.trim().length > 0 &&
      template.name.length <= LIMITS.name &&
      typeof template.content === "string" &&
      template.content.trim().length > 0 &&
      template.content.length <= LIMITS.content
  );
}

function validateTemplates(templates) {
  if (
    !Array.isArray(templates) ||
    templates.length > MAX_TEMPLATES ||
    templates.some((template) => !isValidTemplate(template)) ||
    new Set(templates.map((template) => template.id)).size !== templates.length
  ) {
    throw new Error("The prompt template list contains invalid entries.");
  }
}

function createPromptTemplatesStore(templatesFile) {
  function read() {
    let templates;
    try {
      templates = JSON.parse(fs.readFileSync(templatesFile, "utf8"));
    } catch (error) {
      if (error.code === "ENOENT") {
        return [];
      }
      throw error;
    }

    validateTemplates(templates);
    return templates;
  }

  function save(templates) {
    validateTemplates(templates);
    fs.mkdirSync(path.dirname(templatesFile), { recursive: true });
    const temporaryFile = `${templatesFile}.tmp`;
    fs.writeFileSync(temporaryFile, JSON.stringify(templates, null, 2), "utf8");
    fs.renameSync(temporaryFile, templatesFile);
    return templates;
  }

  return { read, save };
}

module.exports = { createPromptTemplatesStore };
