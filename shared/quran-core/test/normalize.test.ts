import assert from "node:assert/strict";
import test from "node:test";
import {
  compactSearchText,
  normalizeAdvancedSearch,
  normalizeSearch,
  stripMarks,
  toAsciiDigits,
} from "../src/search/normalize.ts";

test("normalizes Persian and Arabic digits", () => {
  assert.equal(toAsciiDigits("۱۲۳۴۵۶۷۸۹۰"), "1234567890");
  assert.equal(toAsciiDigits("١٢٣"), "123");
});

test("normalizes alef and yaa variants for ordinary search", () => {
  assert.equal(normalizeSearch("آأإ ا"),
    "ااا ا");
  assert.equal(normalizeSearch("ی ي ى"), "ي ي ي");
  assert.equal(normalizeSearch("ی", { normalizeAlefYaa: false }), "ی");
});

test("ignores harakat and tatweel", () => {
  assert.equal(normalizeSearch("الرَّحْمَٰنُ"), "الرحمن");
  assert.equal(stripMarks("الرَّحْمَٰن"), "الرحمن");
  assert.equal(compactSearchText("بِسْمِ اللَّهِ"), "بسمالله");
});

test("keeps advanced normalization distinct", () => {
  assert.equal(normalizeAdvancedSearch("إ"), "ا");
  assert.equal(normalizeAdvancedSearch("ى"), "ى");
  assert.equal(normalizeAdvancedSearch("ى", { unifyAlefMaksura: true }), "ي");
});
