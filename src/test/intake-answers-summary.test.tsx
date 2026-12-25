import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import IntakeAnswersSummary from "@/components/IntakeAnswersSummary";
import type { Profile } from "@/components/ui/IntakeForm";

const profile: Profile = {
  state: "West Bengal",
  district: "Kolkata",
  ownership: "prop",
  sector: "manufacturing",
  sectors: ["manufacturing"],
  sectorSelections: [
    {
      sector: "manufacturing",
      subsector: "Textiles, apparel and garments",
      activities: [],
    },
  ],
  subsector: "Textiles, apparel and garments",
  activity: "make",
  activityId: "",
  activityIds: [],
  activityDetail: "Textiles, apparel and garments",
  activityDetails: ["Textiles, apparel and garments"],
  workers: "10-19",
  machines: true,
  sales: "40-100",
  interstate: true,
  has: [],
  export: false,
};

describe("intake answers summary", () => {
  it("shows all selected intake answers on the paperwork output", () => {
    render(<IntakeAnswersSummary profile={profile} />);

    expect(screen.getByRole("heading", { name: "Your selected answers" })).toBeVisible();
    expect(screen.getByText("West Bengal · Kolkata")).toBeVisible();
    expect(screen.getByText("Sole proprietor")).toBeVisible();
    expect(screen.getByText("Manufacturing")).toBeVisible();
    expect(screen.getByText(/Textiles, apparel and garments/)).toBeVisible();
    expect(screen.queryByText("Activities")).not.toBeInTheDocument();
    expect(screen.getByText("10 to 19 employees")).toBeVisible();
    expect(screen.getAllByText("Yes")).toHaveLength(2);
    expect(screen.getByText("₹40 lakh to 1 crore")).toBeVisible();
    expect(screen.getByText("No")).toBeVisible();
  });

  it("clarifies when the machinery question was not asked", () => {
    render(<IntakeAnswersSummary profile={{ ...profile, machines: null }} />);

    expect(screen.getByText("Skipped for this selection")).toBeVisible();
  });
});
