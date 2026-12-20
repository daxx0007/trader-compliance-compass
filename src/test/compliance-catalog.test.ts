import { describe, expect, it } from "vitest";

import {
  DEFAULT_PROFILE,
  getChecklistItems,
  WEST_BENGAL_DISTRICTS,
} from "@/lib/compliance-catalog";

describe("starter compliance catalogue", () => {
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
