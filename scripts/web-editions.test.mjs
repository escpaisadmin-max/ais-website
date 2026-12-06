// Checks for web editions: every published number that can be recomputed is recomputed.
// Run: node --test scripts/web-editions.test.mjs
import test from "node:test";
import assert from "node:assert/strict";
import { webEditions } from "../src/data/webEditions/index.js";
import { libraries } from "../src/lib/publications.js";
import { getHeadTags } from "../src/data/pageMetadata.js";

const nvidia = webEditions["hf-can-nvidia-keep-its-customers"];
const close = (ticker, date) => Object.fromEntries(nvidia.charts.priceIndex.prices.series[ticker])[date];
const pct = (a, b) => ((a / b) - 1) * 100;
const near = (actual, expected, tol, label) => assert.ok(Math.abs(actual - expected) <= tol, `${label}: ${actual} vs ${expected}`);

test("price moves quoted in the text match the daily closes", () => {
  near(close("NVDA", "2026-10-06"), 239.24, 0.005, "record close");
  near(pct(close("NVDA", "2026-12-04"), close("NVDA", "2026-10-06")), -42.0, 0.05, "4 Dec vs peak");
  near(pct(close("NVDA", "2026-11-20"), close("NVDA", "2026-10-06")), -47.5, 0.05, "20 Nov vs peak");
  near(pct(close("NVDA", "2026-11-23"), close("NVDA", "2026-11-20")), 31.5, 0.05, "23 Nov rally");
  near(pct(close("NVDA", "2026-12-04"), close("NVDA", "2026-11-23")), -15.9, 0.05, "fall after reinstatement");
  for (const [ticker, expected] of [["AVGO", 84], ["AMD", 69], ["SMH", 70]]) {
    near((close(ticker, "2026-12-04") / close(ticker, "2026-10-06")) * 100, expected, 0.75, `${ticker} rebased`);
  }
});

test("market value arithmetic holds", () => {
  const shares = 3.34e12 / 138.81; // from the stated $3.34tn market cap at $138.81
  near((239.24 - 125.53) * shares / 1e12, 2.7, 0.06, "value erased by 20 Nov, $tn");
  near(0.14 + 0.11 + 0.11, 0.36, 1e-9, "top three customers");
  near((107.6 / 115.8) * 100, 93, 0.5, "data center share");
  near(0.6 * 74.8, 45, 0.2, "share of capex kept as gross profit");
});

test("scenario numbers recompute", () => {
  const { cases, revenue2026, outlook2027 } = nvidia.scenarios;
  const byKey = Object.fromEntries(cases.map((c) => [c.key, c]));
  near(byKey.bear.market * byKey.bear.share / 100, 360, 1e-9, "bear revenue");
  near(byKey.base.market * byKey.base.share / 100, 690, 1e-9, "base revenue");
  near(byKey.bull.market * byKey.bull.share / 100, 1050, 1e-9, "bull revenue");
  near((byKey.base.required / byKey.base.market) * 100, 28, 0.5, "base share needed at 20x");
  near(pct(byKey.base.required, revenue2026), 4, 0.5, "growth needed at 20x");
  near(pct(360, outlook2027), -34, 0.6, "bear vs next year's outlook");
  near(revenue2026 / 0.8, 390, 3, "2026 market");
  near((1150 / 390) ** (1 / 4) * 100 - 100, 30, 1.2, "base case growth a year");
  near(5.08 + 1.52 * 4.41, 12, 0.25, "discount rate");
  near(138.81 / 18.0, 7.7, 0.05, "Goldman 2027 multiple");
  near(138.81 / 14.12, 9.8, 0.05, "Goldman 2028 bear multiple");
  assert.ok(byKey.bear.market * byKey.bear.share / 100 < byKey.bear.required, "bear falls short");
  assert.ok(byKey.base.market * byKey.base.share / 100 > byKey.base.required, "base covers");
  assert.ok(byKey.bull.market * byKey.bull.share / 100 > byKey.bull.required, "bull covers");
});

test("no dashes used as punctuation in the edition's prose", () => {
  const text = JSON.stringify({ ...nvidia, charts: undefined });
  assert.equal(/[–—]| - /.test(text), false);
});

test("every source id used by a chart is in the source list (once sources are filled)", () => {
  if (!nvidia.sources.length) return;
  const ids = new Set(nvidia.sources.map((s) => s.id));
  for (const chart of Object.values(nvidia.charts)) for (const id of chart.sourceIds || []) assert.ok(ids.has(id), `missing source ${id}`);
});

test("the edition is reachable and has its own head tags", () => {
  assert.ok(libraries.newsletters.items.some((item) => item.id === nvidia.id), "listed in the newsletter library");
  const tags = getHeadTags(`/newsletters/${nvidia.id}`);
  const title = tags.find((t) => t.tag === "title").text;
  assert.ok(title.length <= 60, `title length ${title.length}`);
  const description = tags.find((t) => t.name === "description").content;
  assert.ok(description.length >= 120 && description.length <= 160, `description length ${description.length}`);
  assert.ok(tags.some((t) => t.property === "og:image" && t.content.endsWith("/og.jpg")));
  const graph = JSON.parse(tags.find((t) => t.type === "application/ld+json").text)["@graph"];
  const expected = ["NewsArticle", ...(nvidia.faq?.length ? ["FAQPage"] : []), ...(nvidia.glossary?.length ? ["DefinedTermSet"] : []), "BreadcrumbList"];
  assert.deepEqual(graph.map((node) => [].concat(node["@type"])[0]), expected);
  assert.equal(graph[0].author.length, nvidia.authors.length);
});
