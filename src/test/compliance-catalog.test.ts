import { describe, expect, it } from "vitest";

import { DEFAULT_PROFILE, getChecklistItems } from "@/lib/compliance-catalog";

describe("starter compliance catalogue", () => {
  it("moves IEC into Must do only when the profile plans to export", () => {
    const notExporting = getChecklistItems(DEFAULT_PROFILE).find((item) => item.id === "iec");
    const exporting = getChecklistItems({ ...DEFAULT_PROFILE, exports: true }).find((item) => item.id === "iec");

    expect(notExporting?.group).toBe("do-later");
    expect(exporting?.group).toBe("must-do");
  });

  it("shows worker-related review only when workers are reported", () => {
    const withoutWorkers = getChecklistItems(DEFAULT_PROFILE).some((item) => item.id === "worker-review");
    const withWorkers = getChecklistItems({ ...DEFAULT_PROFILE, workerCount: 3 }).some((item) => item.id === "worker-review");

    expect(withoutWorkers).toBe(false);
    expect(withWorkers).toBe(true);
  });

  it("uses the West Bengal apparel note without applying it to other profiles", () => {
    const localItem = (state: string, sector: string) =>
      getChecklistItems({ ...DEFAULT_PROFILE, state, sector }).find((item) => item.id === "local-permissions");

    expect(localItem("West Bengal", "Apparel")?.detail).toContain("West Bengal apparel");
    expect(localItem("Assam", "Apparel")?.detail).not.toContain("West Bengal apparel");
  });
});