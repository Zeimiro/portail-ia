const assert = require("node:assert/strict");
const test = require("node:test");
const providers = require("../providers.json");
const { getRecommendations, profiles } = require("../assistant-recommendations.js");

test("provides three catalog-backed suggestions for each supported task", () => {
  for (const task of Object.keys(profiles)) {
    const recommendations = getRecommendations(task, providers);
    assert.equal(recommendations.length, 3, `${task} should have three suggestions`);
    assert.ok(recommendations.every((item) => item.reason && item.provider.name));
  }
});

test("puts the research-oriented assistant first and filters unavailable providers", () => {
  const research = getRecommendations("research", providers);
  assert.equal(research[0].provider.id, "perplexity");

  const availableProviders = providers.filter((provider) => provider.id !== "perplexity");
  assert.equal(getRecommendations("research", availableProviders).length, 2);
});

test("returns no suggestions for unsupported tasks or invalid provider lists", () => {
  assert.deepEqual(getRecommendations("unknown", providers), []);
  assert.deepEqual(getRecommendations("coding", null), []);
});
