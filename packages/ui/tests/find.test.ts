import assert from "node:assert/strict";
import { test } from "node:test";

import { findOptions, fold } from "../src/dropdown/find.js";

const options = ["Oman", "Romania", "Isle of Man", "Côte d'Ivoire", "Mali", "Somalia"].map((label) => ({ value: label, label }));
const find = (text: string) => findOptions(options, text).map(({ option, at }) => [option.label, at]);

test("starts of names come first, then starts of words, then the rest", () => {
  assert.deepEqual(find("ma"), [["Mali", 0], ["Isle of Man", 8], ["Oman", 1], ["Romania", 2], ["Somalia", 2]]);
});

test("accents, case and outer spaces don't matter", () => {
  assert.deepEqual(find(" COTE "), [["Côte d'Ivoire", 0]]);
  assert.deepEqual(find("ivoire"), [["Côte d'Ivoire", 7]]);
});

test("no text finds everything, in order", () => {
  assert.deepEqual(find("  ").map(([label]) => label), options.map((option) => option.label));
});

test("folding keeps a text's length", () => {
  for (const text of ["São Tomé", "İzmir", "한국어", "👩‍💻 Dev", "e\u0301"]) assert.equal(fold(text).length, text.length);
});
