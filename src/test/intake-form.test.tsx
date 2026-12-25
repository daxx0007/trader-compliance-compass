import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import IntakeForm from "@/components/ui/IntakeForm";
import { COMPLIANCE_SECTORS } from "@/lib/compliance-catalog";

async function selectDropdown(label: string, option: string) {
  fireEvent.change(screen.getByRole("combobox", { name: label }), {
    target: { value: option },
  });
}

function startForm() {
  fireEvent.click(screen.getByRole("button", { name: "Get Started!" }));
}

describe("business intake form", () => {
  it("shows location first and disables Continue until page answers are complete", async () => {
    render(<IntakeForm onSubmit={vi.fn()} />);

    startForm();
    expect(screen.getAllByRole("heading", { level: 2 })).toHaveLength(1);
    fireEvent.click(screen.getByRole("button", { name: "Continue" }));
    await waitFor(() => expect(screen.getAllByRole("heading", { level: 2 })).toHaveLength(3));

    expect(screen.getByRole("button", { name: "Continue" })).toBeDisabled();
  });

  it("shows every catalog sector and lets users choose its subsector", async () => {
    render(<IntakeForm onSubmit={vi.fn()} />);

    startForm();
    fireEvent.click(screen.getByRole("button", { name: "Continue" }));

    for (const sector of COMPLIANCE_SECTORS) {
      expect(await screen.findByRole("button", { name: sector.label })).toBeVisible();
    }

    fireEvent.click(screen.getByRole("button", { name: "Sole proprietor" }));
    fireEvent.click(screen.getByRole("button", { name: /Agriculture, Forestry and Fishing/ }));
    fireEvent.click(screen.getByRole("button", { name: /Mining and Quarrying/ }));
    expect(screen.getByRole("button", { name: /Mining and Quarrying/ })).toHaveAttribute(
      "aria-pressed",
      "true",
    );

    fireEvent.click(screen.getByRole("button", { name: /Manufacturing/ }));

    await selectDropdown(
      "Agriculture, Forestry and Fishing: choose a subsector",
      "Forestry and plantations",
    );
    await selectDropdown("Mining and Quarrying: choose a subsector", "Coal and mineral mining");
    await selectDropdown("Manufacturing: choose a subsector", "Food processing and beverages");
    expect(
      screen.getByRole("combobox", { name: "Manufacturing: choose a subsector" }),
    ).toHaveTextContent("Food processing and beverages");
    expect(
      screen.queryByRole("heading", { name: /What does your business do/ }),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByRole("heading", { name: /What do you already have/ }),
    ).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Continue" }));
    fireEvent.click(await screen.findByRole("button", { name: "Just me" }));
    expect(screen.getByRole("heading", { name: /Do you sell abroad, or plan to/ })).toBeVisible();
  });

  it("submits sector and subsector answers without requiring activity selections", async () => {
    const onSubmit = vi.fn();
    render(<IntakeForm onSubmit={onSubmit} />);

    startForm();
    fireEvent.click(screen.getByRole("button", { name: "Continue" }));
    fireEvent.click(await screen.findByRole("button", { name: "Sole proprietor" }));
    fireEvent.click(screen.getByRole("button", { name: /Agriculture, Forestry and Fishing/ }));
    expect(screen.getByRole("progressbar")).toHaveAttribute("aria-valuenow", "44");
    await selectDropdown(
      "Agriculture, Forestry and Fishing: choose a subsector",
      "Crop farming and horticulture",
    );
    fireEvent.click(screen.getByRole("button", { name: "Continue" }));
    fireEvent.click(await screen.findByRole("button", { name: "Just me" }));
    fireEvent.click(screen.getByRole("button", { name: "Below ₹20 lakh" }));
    fireEvent.click(screen.getAllByRole("button", { name: "No" })[0]);
    fireEvent.click(screen.getAllByRole("button", { name: "No" })[1]);
    fireEvent.click(screen.getByRole("button", { name: "Show required docs" }));

    expect(onSubmit).toHaveBeenCalledWith(
      expect.objectContaining({
        sectorSelections: [
          {
            sector: "agriculture",
            subsector: "Crop farming and horticulture",
            activities: [],
          },
        ],
        activityIds: [],
      }),
    );
  });
});
