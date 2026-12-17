import { test } from "node:test";
import assert from "node:assert/strict";
import { slug, buildUrl, stripUtm, parseUtm, validate } from "../utm.js";

test("slug normalizes values", () => {
  assert.equal(slug("  Black Friday 2026!! "), "black-friday-2026");
  assert.equal(slug("Café Promo", "_"), "cafe_promo");
  assert.equal(slug("a  --  b"), "a-b");
});

test("buildUrl replaces existing utm and keeps other params + hash", () => {
  const out = buildUrl("https://shop.test/p?id=5&utm_source=old#reviews", {
    utm_source: "Facebook", utm_medium: "CPC", utm_campaign: "Eid Sale", utm_content: "",
  });
  assert.equal(out, "https://shop.test/p?id=5&utm_source=facebook&utm_medium=cpc&utm_campaign=eid-sale#reviews");
});

test("raw mode keeps values but still encodes", () => {
  assert.equal(buildUrl("https://a.test/", { utm_source: "News Letter" }, { normalize: false }), "https://a.test/?utm_source=News+Letter");
});

test("strip and parse", () => {
  const u = "https://a.test/?x=1&utm_source=fb&utm_campaign=c";
  assert.equal(stripUtm(u), "https://a.test/?x=1");
  assert.deepEqual(parseUtm(u), { utm_source: "fb", utm_campaign: "c" });
});

test("validate", () => {
  assert.deepEqual(validate({ utm_source: "fb", utm_medium: "cpc", utm_campaign: "spring_sale" }), []);
  assert.deepEqual(validate({ utm_source: "Facebook Ads", utm_medium: "cpc" }), [
    "utm_campaign is required",
    "utm_source should be lower-case without spaces",
  ]);
});
