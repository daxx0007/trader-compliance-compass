import { describe, expect, it } from "vitest";

import { COMPLIANCE_SUBSECTORS } from "@/lib/compliance-catalog";
import { ACTIVE_BUSINESS_SECTOR_IDS, getBusinessActivities } from "@/lib/business-classification";

describe("business activity classification", () => {
  it("provides activities for every configured sector and subsector", () => {
    for (const [sector, subsectors] of Object.entries(COMPLIANCE_SUBSECTORS)) {
      for (const subsector of subsectors) {
        expect(
          getBusinessActivities(sector, subsector),
          `${sector}: ${subsector}`,
        ).not.toHaveLength(0);
      }
    }
  });

  it("tailors real estate activities to the selected property subsector", () => {
    const residential = getBusinessActivities("real-estate", "Residential property");
    const brokerage = getBusinessActivities("real-estate", "Property brokerage and consultancy");

    expect(residential.map((activity) => activity.label)).toContain(
      "Renting or leasing residential property",
    );
    expect(residential.map((activity) => activity.label)).toContain(
      "Managing residential property",
    );
    expect(brokerage.map((activity) => activity.label)).toContain(
      "Providing property valuation or appraisal",
    );
    expect(residential).not.toEqual(brokerage);
    expect(residential.some((activity) => activity.label.includes("Manufacturing"))).toBe(false);
  });

  it("uses sector-specific activities and rejects unknown subsectors", () => {
    const realEstate = getBusinessActivities("real-estate", "Residential property");
    const manufacturing = getBusinessActivities("manufacturing", "Food processing and beverages");

    expect(realEstate).not.toEqual(manufacturing);
    expect(manufacturing.map((activity) => activity.label)).toContain(
      "Processing or preserving fruit and vegetables",
    );
    expect(getBusinessActivities("real-estate", "Unknown property")).toEqual([]);
  });

  it("uses distinct activities for every manufacturing subsector", () => {
    const activitySets = COMPLIANCE_SUBSECTORS.manufacturing.map((subsector) =>
      getBusinessActivities("manufacturing", subsector)
        .map((activity) => activity.id)
        .join(","),
    );

    expect(new Set(activitySets).size).toBe(COMPLIANCE_SUBSECTORS.manufacturing.length);
    expect(getBusinessActivities("manufacturing", "Textiles, apparel and garments")).toContainEqual(
      expect.objectContaining({ id: "textile-dyeing-printing" }),
    );
    expect(getBusinessActivities("manufacturing", "Leather and footwear")).toContainEqual(
      expect.objectContaining({ id: "leather-tanning" }),
    );
    expect(getBusinessActivities("manufacturing", "Plastic and rubber products")).toContainEqual(
      expect.objectContaining({ id: "plastic-recycling" }),
    );
  });

  it("uses an explicit, distinct activity list for every active sector subsector", () => {
    for (const sector of ACTIVE_BUSINESS_SECTOR_IDS) {
      const subsectors = COMPLIANCE_SUBSECTORS[sector];
      const activitySets = subsectors.map((subsector) =>
        getBusinessActivities(sector, subsector)
          .map((activity) => activity.id)
          .join(","),
      );

      expect(new Set(activitySets).size, sector).toBe(subsectors.length);
      expect(getBusinessActivities(sector, "Unknown subsector"), sector).toEqual([]);
    }
  });
});
