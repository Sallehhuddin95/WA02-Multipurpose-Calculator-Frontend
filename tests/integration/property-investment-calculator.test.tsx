import React from "react";
import { fireEvent, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it } from "vitest";

import { PropertyInvestmentCalculator } from "@/features/property-investment";

describe("PropertyInvestmentCalculator", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it("shows live property, REIT, and ranking overviews immediately on load", () => {
    render(<PropertyInvestmentCalculator />);

    expect(screen.getByText(/property overview/i)).toBeInTheDocument();
    expect(screen.getByText(/reit overview/i)).toBeInTheDocument();
    expect(screen.getByText(/strategy ranking/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/purchase price/i)).toBeInTheDocument();
  });

  it("keeps detailed ownership expenses collapsed by default and expands on click", async () => {
    const user = userEvent.setup();
    render(<PropertyInvestmentCalculator />);

    expect(
      screen.queryByLabelText(/maintenance allowance \(monthly\)/i),
    ).not.toBeInTheDocument();

    await user.click(
      screen.getByRole("button", { name: /property expenses/i }),
    );

    expect(
      screen.getByLabelText(/maintenance allowance \(monthly\)/i),
    ).toBeInTheDocument();
  });

  it("switches to the loan-principal input mode and shows the loan principal field", async () => {
    const user = userEvent.setup();

    render(<PropertyInvestmentCalculator />);

    await user.click(
      screen.getByRole("radio", { name: /loan principal directly/i }),
    );

    expect(screen.getByLabelText(/^loan principal$/i)).toBeInTheDocument();
  });

  it("switches the exit assumption to an expected exit price and shows that field", async () => {
    const user = userEvent.setup();

    render(<PropertyInvestmentCalculator />);

    await user.click(
      screen.getByRole("radio", { name: /expected exit price/i }),
    );

    expect(screen.getByLabelText(/^expected exit price$/i)).toBeInTheDocument();
  });

  it("shows the yearly projection table once expanded", async () => {
    const user = userEvent.setup();

    render(<PropertyInvestmentCalculator />);

    const yearlyProjectionSection = screen
      .getByText(/yearly projection/i)
      .closest("section") as HTMLElement;

    expect(
      within(yearlyProjectionSection).queryByRole("table"),
    ).not.toBeInTheDocument();

    await user.click(
      screen.getByRole("button", { name: /show yearly projection/i }),
    );

    expect(
      within(yearlyProjectionSection).getByRole("table"),
    ).toBeInTheDocument();
    expect(
      within(yearlyProjectionSection).getByRole("columnheader", {
        name: /^loan balance$/i,
      }),
    ).toBeInTheDocument();
  });

  it("shows validation guidance live when down payment exceeds purchase price", async () => {
    render(<PropertyInvestmentCalculator />);

    fireEvent.change(screen.getByLabelText(/purchase price/i), {
      target: { value: "300000" },
    });
    fireEvent.change(screen.getByLabelText(/down payment/i), {
      target: { value: "350000" },
    });

    expect(
      await screen.findByText(/down payment cannot exceed purchase price/i),
    ).toBeInTheDocument();
    expect(screen.queryByText(/property overview/i)).not.toBeInTheDocument();
  });

  it("shows validation guidance live when holding period exceeds financing tenure", async () => {
    render(<PropertyInvestmentCalculator />);

    fireEvent.change(screen.getByLabelText(/holding period/i), {
      target: { value: "40" },
    });

    expect(
      await screen.findByText(
        /holding period cannot exceed the financing tenure/i,
      ),
    ).toBeInTheDocument();
  });

  it("shows the MRTT payment treatment and cost field by default", () => {
    render(<PropertyInvestmentCalculator />);

    expect(
      screen.getByRole("radio", { name: /upfront cash cost/i }),
    ).toBeInTheDocument();
    expect(screen.getByLabelText(/^mrtt cost$/i)).toBeInTheDocument();
  });

  it("switches to MLTT and shows the recurring annual cost field instead", async () => {
    const user = userEvent.setup();

    render(<PropertyInvestmentCalculator />);

    await user.click(
      screen.getByRole("radio", { name: /mltt \(recurring premium\)/i }),
    );

    expect(screen.getByLabelText(/annual mltt cost/i)).toBeInTheDocument();
    expect(
      screen.queryByRole("radio", { name: /upfront cash cost/i }),
    ).not.toBeInTheDocument();
  });

  it("accepts a zero REIT initial capital without validation error", () => {
    render(<PropertyInvestmentCalculator />);

    fireEvent.change(screen.getByLabelText(/reit initial capital/i), {
      target: { value: "0" },
    });

    expect(
      screen.queryByText(/reit initial capital cannot be negative/i),
    ).not.toBeInTheDocument();
    expect(
      screen.getAllByText(/reit \(instalment-matched\)/i).length,
    ).toBeGreaterThan(0);
    expect(
      screen.getAllByText(/reit \(instalment \+ costs\)/i).length,
    ).toBeGreaterThan(0);
  });

  it("keeps one-off upfront costs unchecked by default, auto-calculates MOT when checked, and supports Free MOT plus renovation and other costs", async () => {
    const user = userEvent.setup();
    render(<PropertyInvestmentCalculator />);

    const oneOffCheckbox = screen.getByRole("checkbox", {
      name: /include one-off upfront costs/i,
    });
    expect(oneOffCheckbox).not.toBeChecked();
    expect(
      screen.queryByLabelText(/^mot & stamp duty$/i),
    ).not.toBeInTheDocument();

    await user.click(oneOffCheckbox);

    // Default purchase price is RM 450,000 -> Auto MOT = RM 8,000.00
    expect(screen.getByLabelText(/^mot & stamp duty$/i)).toBeInTheDocument();
    expect(
      screen.getByLabelText(/^renovation & furnishing$/i),
    ).toBeInTheDocument();
    expect(screen.getByLabelText(/^other one-off costs$/i)).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: /auto \(rm\s+8,000\.00\)/i }),
    ).toBeInTheDocument();
    expect(screen.getAllByText("RM 8,000.00").length).toBeGreaterThan(0);

    // Updating purchase price to RM 500,000 updates auto MOT to RM 9,000.00 live
    fireEvent.change(screen.getByLabelText(/purchase price/i), {
      target: { value: "500000" },
    });
    expect(
      screen.getByRole("button", { name: /auto \(rm\s+9,000\.00\)/i }),
    ).toBeInTheDocument();

    // Selecting Free MOT sets MOT to RM 0, and adding reno + POC/POT updates total
    await user.click(screen.getByRole("button", { name: /free mot/i }));
    expect(screen.getByLabelText(/^mot & stamp duty$/i)).toHaveValue("0");

    fireEvent.change(screen.getByLabelText(/^renovation & furnishing$/i), {
      target: { value: "25000" },
    });
    fireEvent.change(screen.getByLabelText(/^other one-off costs$/i), {
      target: { value: "3500" },
    });

    expect(screen.getAllByText("RM 28,500.00").length).toBeGreaterThan(0);

    // Clicking Auto restores auto MOT (RM 9,000 + RM 25,000 + RM 3,500 = RM 37,500)
    await user.click(
      screen.getByRole("button", { name: /auto \(rm\s+9,000\.00\)/i }),
    );
    expect(screen.getAllByText("RM 37,500.00").length).toBeGreaterThan(0);
  });

  it("rejects negative one-off costs while enabled and ignores them once unchecked", async () => {
    const user = userEvent.setup();
    render(<PropertyInvestmentCalculator />);

    const oneOffCheckbox = screen.getByRole("checkbox", {
      name: /include one-off upfront costs/i,
    });
    await user.click(oneOffCheckbox);

    fireEvent.change(screen.getByLabelText(/^renovation & furnishing$/i), {
      target: { value: "-5000" },
    });

    expect(
      await screen.findByText(/renovation & furnishing cost cannot be negative/i),
    ).toBeInTheDocument();
    expect(screen.queryByText(/property overview/i)).not.toBeInTheDocument();

    await user.click(oneOffCheckbox);
    expect(screen.getByText(/property overview/i)).toBeInTheDocument();
  });
});
