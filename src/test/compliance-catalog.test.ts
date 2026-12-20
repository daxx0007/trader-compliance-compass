import { describe, expect, it } from "vitest";

import {
  COMPLIANCE_DOCUMENTS,
  COMPLIANCE_SECTORS,
  DEFAULT_PROFILE,
  getApplicableDocuments,
  getChecklistItems,
  WEST_BENGAL_DISTRICTS,
} from "@/lib/compliance-catalog";

describe("starter compliance catalogue", () => {
  it("enables every sector in the uploaded catalog", () => {
    expect(COMPLIANCE_SECTORS.map((sector) => sector.id)).toEqual([
      "manufacturing",
      "food",
      "retail",
      "agri",
      "apparel",
      "construction",
      "transport",
      "it",
      "healthcare",
      "professional",
      "other",
    ]);
  });

  it("matches common and sector-specific documents against intake answers", () => {
    const documents = getApplicableDocuments({
      state: "West Bengal",
      ownership: "prop",
      sector: "manufacturing",
      activity: "make",
      workers: "10-19",
      machines: true,
      sales: "lt20",
      interstate: false,
      export: false,
    });
    const ids = documents.map((document) => document.id);

    expect(ids).toContain("pan");
    expect(ids).toContain("factory_licence");
    expect(ids).toContain("pollution");
    expect(ids).not.toContain("food_license");
  });

  it("requires a matching answer for conditional rules and supports alternative rules", () => {
    const baseAnswers = {
      state: "West Bengal",
      ownership: "prop",
      sector: "manufacturing",
      activity: "make",
      workers: "10-19",
      machines: false,
      sales: "lt20",
      interstate: false,
      export: false,
    };
    const withoutMachineRule = getApplicableDocuments(baseAnswers).map((document) => document.id);
    const withInterstateRule = getApplicableDocuments({
      ...baseAnswers,
      interstate: true,
    }).map((document) => document.id);

    expect(withoutMachineRule).not.toContain("factory_licence");
    expect(withInterstateRule).toContain("gst");
  });

  it("includes only common documents when no sector is selected", () => {
    const documents = getApplicableDocuments({
      state: "West Bengal",
      ownership: "prop",
      sector: "",
      activity: "make",
      workers: "0",
      machines: null,
      sales: "lt20",
      interstate: false,
      export: false,
    });

    expect(documents.length).toBeGreaterThan(0);
    expect(documents.every((document) => document.sectors.includes("all"))).toBe(true);
    expect(COMPLIANCE_DOCUMENTS).toContainEqual(
      expect.objectContaining({ id: "pan", verified: false }),
    );
  });

  it("does not apply the West Bengal catalog to businesses in other states", () => {
    expect(
      getApplicableDocuments({
        state: "Maharashtra",
        ownership: "prop",
        sector: "manufacturing",
        activity: "make",
        workers: "0",
        machines: null,
        sales: "lt20",
        interstate: false,
        export: false,
      }),
    ).toEqual([]);
  });

  it("shows IEC paperwork for exporters and importers with an application link", () => {
    const notExporting = getChecklistItems(DEFAULT_PROFILE).some((item) => item.id === "iec");
    const exporting = getChecklistItems({ ...DEFAULT_PROFILE, exports: true }).some(
      (item) => item.id === "iec",
    );
    const importing = getChecklistItems({ ...DEFAULT_PROFILE, imports: true }).find(
      (item) => item.id === "iec",
    );

    expect(notExporting).toBe(false);
    expect(exporting).toBe(true);
    expect(importing?.websites).toContainEqual({
      label: "Apply for IEC on DGFT",
      url: "https://www.dgft.gov.in/CP/",
    });
  });

  it("shows ESI and EPF cards at their employee bands", () => {
    const tenEmployees = getChecklistItems({ ...DEFAULT_PROFILE, workerCount: 10 }).map(
      (item) => item.id,
    );
    const twentyEmployees = getChecklistItems({ ...DEFAULT_PROFILE, workerCount: 20 }).map(
      (item) => item.id,
    );

    expect(tenEmployees).toContain("esi");
    expect(tenEmployees).not.toContain("epf");
    expect(twentyEmployees).toContain("epf");
    expect(
      getChecklistItems({ ...DEFAULT_PROFILE, workerCount: 10 }).find((item) => item.id === "esi")
        ?.title,
    ).toContain("Employees' State Insurance (ESI)");
  });

  it("only shows GST paperwork when the sales range or channel calls for a check", () => {
    const underThreshold = getChecklistItems(DEFAULT_PROFILE).some(
      (item) => item.id === "gst-review",
    );
    const higherSales = getChecklistItems({ ...DEFAULT_PROFILE, turnover: "20-40l" }).some(
      (item) => item.id === "gst-review",
    );
    const interStateSales = getChecklistItems({ ...DEFAULT_PROFILE, interstateSales: true }).some(
      (item) => item.id === "gst-review",
    );

    expect(underThreshold).toBe(false);
    expect(higherSales).toBe(true);
    expect(interStateSales).toBe(true);
  });

  it("hides registrations already reported by the business", () => {
    const items = getChecklistItems({
      ...DEFAULT_PROFILE,
      exports: true,
      has: ["gst", "iec"],
    }).map((item) => item.id);

    expect(items).not.toContain("gst-review");
    expect(items).not.toContain("iec");
  });

  it("provides all West Bengal district portals and tailors local paperwork to the selected district", () => {
    const localItem = getChecklistItems({
      ...DEFAULT_PROFILE,
      state: "West Bengal",
      district: "Howrah",
    }).find((item) => item.id === "local-permissions");

    expect(WEST_BENGAL_DISTRICTS).toHaveLength(23);
    expect(localItem?.detail).toContain("Howrah");
    expect(localItem?.websites).toContainEqual({
      label: "Howrah official website",
      url: "https://howrah.gov.in/",
    });
  });
});
