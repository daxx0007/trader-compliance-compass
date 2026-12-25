import { describe, expect, it } from "vitest";

import { getBusinessBenefits } from "@/lib/business-benefits";
import { DEFAULT_PROFILE } from "@/lib/compliance-catalog";

describe("business benefit guide", () => {
  it("shows relevant official options and expands manufacturing-only benefits", () => {
    const traderBenefits = getBusinessBenefits({
      ...DEFAULT_PROFILE,
      activity: "Sell only",
      sector: "Textiles & apparel",
      state: "West Bengal",
    });
    const manufacturerBenefits = getBusinessBenefits({
      ...DEFAULT_PROFILE,
      activity: "Manufacture only",
    });
    const makeBenefits = getBusinessBenefits({
      ...DEFAULT_PROFILE,
      activity: "make",
    });

    expect(traderBenefits.map((benefit) => benefit.id)).toContain("cgtmse");
    expect(traderBenefits.map((benefit) => benefit.id)).toContain("gem");
    expect(traderBenefits.map((benefit) => benefit.id)).toContain("west-bengal-services");
    expect(traderBenefits.map((benefit) => benefit.id)).not.toContain("zed");
    expect(manufacturerBenefits.map((benefit) => benefit.id)).toContain("zed");
    expect(makeBenefits.map((benefit) => benefit.id)).toContain("zed");
  });
});
