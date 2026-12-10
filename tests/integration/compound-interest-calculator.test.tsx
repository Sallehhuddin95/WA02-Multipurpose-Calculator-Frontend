import React from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it } from "vitest";

import { CompoundInterestCalculator } from "@/features/compound-interest";

describe("CompoundInterestCalculator", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it("calculates live on load and updates immediately when inputs or presets change", async () => {
    const user = userEvent.setup();

    render(<CompoundInterestCalculator />);

    expect(screen.getByText(/projected balance/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/monthly contribution/i)).toBeInTheDocument();
    expect(
      screen.getByRole("img", { name: /final balance breakdown/i }),
    ).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "RM 50k" }));

    expect(screen.getByLabelText(/starting principal/i)).toHaveValue("50,000");
  });

  it("shows validation guidance and hides stale results when annual rate is negative", async () => {
    render(<CompoundInterestCalculator />);

    expect(screen.getByText(/projected balance/i)).toBeInTheDocument();

    const annualRateInput = screen.getByLabelText(/annual rate/i);
    fireEvent.change(annualRateInput, { target: { value: "-4" } });

    expect(
      await screen.findByText(/annual rate cannot be negative/i),
    ).toBeInTheDocument();
    expect(screen.queryByText(/projected balance/i)).not.toBeInTheDocument();
    expect(screen.getByText(/check your inputs/i)).toBeInTheDocument();
  });

  it("expands the projection table and supports switching between yearly and all periods", async () => {
    const user = userEvent.setup();

    render(<CompoundInterestCalculator />);

    expect(screen.queryByRole("table")).not.toBeInTheDocument();

    await user.click(
      screen.getByRole("button", { name: /show projection table/i }),
    );

    expect(screen.getByRole("table")).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: /^yearly$/i }),
    ).toHaveAttribute("aria-pressed", "true");
    expect(
      screen.getByRole("button", { name: /all periods/i }),
    ).toBeInTheDocument();
  });

  it("exposes the plain-language metric glossary", async () => {
    const user = userEvent.setup();

    render(<CompoundInterestCalculator />);

    const glossaryTrigger = screen.getByRole("button", {
      name: /what do these numbers mean/i,
    });
    expect(glossaryTrigger).toBeInTheDocument();

    await user.click(glossaryTrigger);

    expect(
      screen.getByText(/extra profit earned purely from compound returns/i),
    ).toBeInTheDocument();
  });
});
