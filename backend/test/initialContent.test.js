import assert from "node:assert/strict";
import test from "node:test";
import { INITIAL_CONTENT } from "../src/initialContent.js";

test("seed includes all current portfolio page documents", () => {
  assert.deepEqual(
    INITIAL_CONTENT.siteContent.map(({ id }) => id),
    ["home", "projects", "experience"],
  );
});

test("seed includes the seven existing projects with stable unique IDs", () => {
  const projectIds = INITIAL_CONTENT.projects.map(({ id }) => id);

  assert.equal(projectIds.length, 7);
  assert.equal(new Set(projectIds).size, projectIds.length);
  assert.deepEqual(projectIds, [
    "wattchain",
    "am-nexus-capital",
    "verydorm",
    "spam-detector-model",
    "trex-collection",
    "argust-trust",
    "fintrack",
  ]);
});

test("seed preserves current experience and skills", () => {
  const experience = INITIAL_CONTENT.siteContent.find(({ id }) => id === "experience").data;

  assert.equal(experience.entries.length, 5);
  assert.equal(experience.skillGroups.length, 5);
  assert.equal(experience.education.institution, "Dedan Kimathi University of Technology");
});

test("project ordering is explicit and existing media references are retained", () => {
  INITIAL_CONTENT.projects.forEach((project, index) => {
    assert.equal(project.data.order, index);
    assert.ok(project.data.media.length > 0);
  });
});