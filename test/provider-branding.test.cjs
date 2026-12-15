const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");
const providers = require("../providers.json");

const logoFiles = {
  claude: "anthropic.svg",
  chatgpt: "chatgpt.svg",
  gemini: "gemini.svg",
  "microsoft-copilot": "microsoft-copilot.svg",
  perplexity: "perplexity.svg",
  "mistral-le-chat": "mistral.svg",
  deepseek: "deepseek.svg",
  "github-copilot": "github-copilot.svg"
};

test("maps every catalog assistant to its publisher and a bundled local logo", () => {
  for (const provider of providers) {
    assert.ok(provider.brandName, `${provider.id} should name its publisher`);
    const logoFile = logoFiles[provider.id];
    assert.ok(logoFile, `${provider.id} should have a bundled logo mapping`);
    const logo = fs.readFileSync(
      path.join(__dirname, "..", "assets", "brands", logoFile),
      "utf8"
    );
    assert.match(logo, /^<svg\b/);
    assert.match(logo.trim(), /<\/svg>$/);
    assert.doesNotMatch(logo, /<script\b|(?:href|src)=["']https?:\/\//i);
  }
});
