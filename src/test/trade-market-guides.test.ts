import { describe, expect, it } from "vitest";

import {
  getMarketDocuments,
  getMarketSummary,
  TRADE_MARKET_GUIDES,
} from "@/lib/trade-market-guides";

describe("trade market guides", () => {
  it("includes the requested markets with official source links", () => {
    expect(TRADE_MARKET_GUIDES.map((market) => market.id)).toEqual([
      "uk",
      "switzerland",
      "norway",
      "uae",
      "new-zealand",
      "oman",
      "eu",
      "usa",
      "canada",
    ]);

    for (const market of TRADE_MARKET_GUIDES) {
      expect(market.websites.length).toBeGreaterThan(0);
      expect(market.websites.every((website) => website.url.startsWith("https://"))).toBe(true);
    }
  });

  it("uses sector-specific guidance without applying textile claims to other sectors", () => {
    const uk = TRADE_MARKET_GUIDES.find((market) => market.id === "uk");
    if (!uk) throw new Error("UK trade market guide is missing");
    expect(getMarketSummary(uk, "Textiles & apparel")).toBe(uk.textileSummary);
    expect(getMarketSummary(uk, "Food & beverages")).toBe(uk.generalSummary);
  });

  it("provides compact country-specific document names, costs, and official links", () => {
    for (const market of TRADE_MARKET_GUIDES) {
      for (const flow of ["export", "import"] as const) {
        const documents = getMarketDocuments(market, flow, "Textiles & apparel");
        expect(getMarketDocuments(market, flow, "Textiles & apparel")).toEqual(documents);
        for (const document of documents) {
          expect(document.name.trim()).not.toBe("");
          expect(document.cost.trim()).not.toBe("");
          expect(document.linkLabel.trim()).not.toBe("");
          expect(document.linkUrl.startsWith("https://")).toBe(true);
        }
      }
    }

    const eu = TRADE_MARKET_GUIDES.find((market) => market.id === "eu");
    if (!eu) throw new Error("EU trade market guide is missing");
    const euDocs = getMarketDocuments(eu, "export", "Textiles & apparel");
    expect(euDocs.map((document) => document.name)).toEqual(["EU textile fibre-content label"]);
  });
});
