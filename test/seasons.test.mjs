import assert from "node:assert/strict";
import { test } from "node:test";
import { cacheControl } from "../src/cache.mjs";
import { seasonAt, themes } from "../src/seasons.mjs";

const at = (iso) => seasonAt(Date.parse(iso));
const iso = (time) => new Date(time).toISOString();

test("christmas runs from 1 December to the end of 6 January", () => {
  assert.equal(at("2026-11-30T23:59:59Z").theme, null);
  assert.equal(at("2026-12-01T00:00:00Z").theme, themes.christmas);
  assert.equal(at("2027-01-02T00:00:00Z").theme, themes.christmas);
  assert.equal(at("2027-01-06T23:59:59Z").theme, themes.christmas);
  assert.equal(at("2027-01-07T00:00:00Z").theme, null);
});

test("the next change is always the nearest boundary", () => {
  assert.equal(iso(at("2026-12-23T12:00:00Z").changesAt), "2026-12-31T00:00:00.000Z");
  assert.equal(iso(at("2027-01-06T12:00:00Z").changesAt), "2027-01-07T00:00:00.000Z");
  assert.equal(iso(at("2027-07-01T12:00:00Z").changesAt), "2027-08-31T23:00:00.000Z");
});

const runs = (theme, start, end) => {
  assert.notEqual(at(iso(Date.parse(start) - 1000)).theme, theme);
  assert.equal(at(start).theme, theme);
  assert.equal(at(iso(Date.parse(end) - 1000)).theme, theme);
  assert.notEqual(at(end).theme, theme);
};

test("new year replaces christmas on 31 December and 1 January", () => {
  runs(themes.newyear, "2026-12-31T00:00:00Z", "2027-01-02T00:00:00Z");
});

test("easter runs from Good Friday to Easter Monday", () => {
  runs(themes.easter, "2027-03-26T00:00:00Z", "2027-03-29T23:00:00Z");
  runs(themes.easter, "2028-04-13T23:00:00Z", "2028-04-17T23:00:00Z");
  runs(themes.easter, "2030-04-18T23:00:00Z", "2030-04-22T23:00:00Z");
});

test("summer, halloween and bonfire night follow London midnight", () => {
  runs(themes.summer, "2027-06-20T23:00:00Z", "2027-08-31T23:00:00Z");
  runs(themes.halloween, "2027-10-23T23:00:00Z", "2027-11-01T00:00:00Z");
  runs(themes.bonfire, "2027-11-03T00:00:00Z", "2027-11-06T00:00:00Z");
});

test("cached pages never outlive the season", () => {
  const end = Date.parse("2027-01-07T00:00:00Z");
  assert.equal(cacheControl(end - 10 * 86_400_000, end), "public, max-age=3600, stale-while-revalidate=86400");
  assert.equal(cacheControl(end - 7_200_000, end), "public, max-age=3600, stale-while-revalidate=3600");
  assert.equal(cacheControl(end - 60_500, end), "public, max-age=60, stale-while-revalidate=0");
});
