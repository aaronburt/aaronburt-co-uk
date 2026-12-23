import assert from "node:assert/strict";
import { test } from "node:test";
import { cacheControl } from "../src/cache.mjs";
import { seasonAt, themes } from "../src/seasons.mjs";

const at = (iso) => seasonAt(Date.parse(iso));
const iso = (time) => new Date(time).toISOString();

test("christmas runs from 1 December to the end of 6 January", () => {
  assert.equal(at("2026-11-30T23:59:59Z").theme, null);
  assert.equal(at("2026-12-01T00:00:00Z").theme, themes.christmas);
  assert.equal(at("2026-12-31T23:59:59Z").theme, themes.christmas);
  assert.equal(at("2027-01-06T23:59:59Z").theme, themes.christmas);
  assert.equal(at("2027-01-07T00:00:00Z").theme, null);
});

test("the next change is always the nearest boundary", () => {
  assert.equal(iso(at("2026-12-23T12:00:00Z").changesAt), "2027-01-07T00:00:00.000Z");
  assert.equal(iso(at("2027-01-06T12:00:00Z").changesAt), "2027-01-07T00:00:00.000Z");
  assert.equal(iso(at("2027-07-01T12:00:00Z").changesAt), "2027-12-01T00:00:00.000Z");
});

test("cached pages never outlive the season", () => {
  const end = Date.parse("2027-01-07T00:00:00Z");
  assert.equal(cacheControl(end - 10 * 86_400_000, end), "public, max-age=3600, stale-while-revalidate=86400");
  assert.equal(cacheControl(end - 7_200_000, end), "public, max-age=3600, stale-while-revalidate=3600");
  assert.equal(cacheControl(end - 60_500, end), "public, max-age=60, stale-while-revalidate=0");
});
