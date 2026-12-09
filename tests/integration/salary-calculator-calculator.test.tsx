import React from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { SalaryCalculator } from "@/features/salary-calculator";

describe("SalaryCalculator", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("shows live salary breakdown and employer cost immediately on load", () => {
    render(<SalaryCalculator />);

    expect(screen.getByText(/Employee Breakdown/i)).toBeInTheDocument();
    expect(screen.getAllByText(/Employer Cost/i).length).toBeGreaterThan(0);
    expect(
      screen.getAllByText(/Net take-home salary/i).length,
    ).toBeGreaterThan(0);
    expect(screen.getAllByText(/Total employer cost/i).length).toBeGreaterThan(
      0,
    );
    expect(
      screen.getByRole("img", { name: /where your monthly gross salary goes/i }),
    ).toBeInTheDocument();
  });

  it("renders all four deduction lines for default Malaysian scenario", () => {
    render(<SalaryCalculator />);

    expect(screen.getAllByText("EPF (Employee)").length).toBeGreaterThan(0);
    expect(screen.getAllByText("SOCSO").length).toBeGreaterThan(0);
    expect(screen.getAllByText("EIS (SIP)").length).toBeGreaterThan(0);
    expect(screen.getAllByText("PCB (MTD)").length).toBeGreaterThan(0);
  });

  it("shows employer contribution lines", () => {
    render(<SalaryCalculator />);

    expect(screen.getAllByText("EPF (Employer)").length).toBeGreaterThan(0);
    expect(screen.getAllByText("SOCSO (Employer)").length).toBeGreaterThan(0);
    expect(screen.getAllByText("EIS (Employer)").length).toBeGreaterThan(0);
  });

  it("shows segmented radio options for all three worker categories", () => {
    render(<SalaryCalculator />);

    expect(
      screen.getByRole("radio", { name: "Malaysian citizen" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("radio", { name: "Permanent resident" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("radio", { name: "Foreign worker" }),
    ).toBeInTheDocument();
  });

  it("shows EPF opt-in toggle and editable 30% default PCB rate for foreign worker", async () => {
    const user = userEvent.setup();
    render(<SalaryCalculator />);

    expect(
      screen.queryByLabelText(/foreign worker pcb rate/i),
    ).not.toBeInTheDocument();

    await user.click(screen.getByRole("radio", { name: "Foreign worker" }));

    expect(screen.getByText(/Opt in to EPF contributions/i)).toBeInTheDocument();

    const pcbRateInput = screen.getByLabelText(/foreign worker pcb rate/i);
    expect(pcbRateInput).toHaveValue("30");
    expect(screen.getByText("-RM 1,500.00")).toBeInTheDocument();

    fireEvent.change(pcbRateInput, { target: { value: "10" } });
    expect(screen.getByText("-RM 500.00")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "15%" }));
    expect(pcbRateInput).toHaveValue("15");
    expect(screen.getByText("-RM 750.00")).toBeInTheDocument();

    fireEvent.change(pcbRateInput, { target: { value: "" } });
    expect(screen.getByText("-RM 1,500.00")).toBeInTheDocument();
  });

  it("rejects out-of-range foreign worker PCB rate and ignores it once switched to Malaysian citizen", async () => {
    const user = userEvent.setup();
    render(<SalaryCalculator />);

    await user.click(screen.getByRole("radio", { name: "Foreign worker" }));
    const pcbRateInput = screen.getByLabelText(/foreign worker pcb rate/i);

    fireEvent.change(pcbRateInput, { target: { value: "120" } });
    expect(
      await screen.findByText(/Foreign worker PCB rate cannot exceed 100%/i),
    ).toBeInTheDocument();
    expect(screen.queryByText(/Employee Breakdown/i)).not.toBeInTheDocument();

    await user.click(screen.getByRole("radio", { name: "Malaysian citizen" }));
    expect(screen.getByText(/Employee Breakdown/i)).toBeInTheDocument();
  });

  it("hides EPF opt-in for Malaysian citizen", () => {
    render(<SalaryCalculator />);

    expect(
      screen.queryByText(/Opt in to EPF contributions/i),
    ).not.toBeInTheDocument();
  });

  it("hides the EPF rate fields for a foreign worker without the EPF opt-in", async () => {
    const user = userEvent.setup();
    render(<SalaryCalculator />);

    expect(screen.getByLabelText(/employee epf rate/i)).toBeInTheDocument();

    await user.click(screen.getByRole("radio", { name: "Foreign worker" }));

    expect(
      screen.queryByLabelText(/employee epf rate/i),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByLabelText(/employer epf rate/i),
    ).not.toBeInTheDocument();
  });

  it("shows the EPF rate fields once a foreign worker opts in to EPF", async () => {
    const user = userEvent.setup();
    render(<SalaryCalculator />);

    await user.click(screen.getByRole("radio", { name: "Foreign worker" }));
    await user.click(screen.getByText(/Opt in to EPF contributions/i));

    expect(screen.getByLabelText(/employee epf rate/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/employer epf rate/i)).toBeInTheDocument();
  });

  it("shows Lindung24 checkbox and reveals phase radio options when opted in", async () => {
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(new Date("2026-12-09T12:00:00+08:00"));

    const user = userEvent.setup();
    render(<SalaryCalculator />);

    expect(screen.getByText(/Lindung24 protection/i)).toBeInTheDocument();
    expect(
      screen.queryByRole("radio", { name: "Phase 1 (0.75%)" }),
    ).not.toBeInTheDocument();

    await user.click(screen.getByText(/Lindung24 protection/i));

    const phase1Radio = screen.getByRole("radio", { name: "Phase 1 (0.75%)" });
    const phase2Radio = screen.getByRole("radio", { name: "Phase 2 (1.00%)" });
    const phase3Radio = screen.getByRole("radio", { name: "Phase 3 (1.25%)" });

    expect(phase1Radio).toBeChecked();
    expect(phase2Radio).not.toBeChecked();
    expect(phase3Radio).not.toBeChecked();
    expect(screen.getByText("-RM 37.15")).toBeInTheDocument();
    expect(screen.getByText("Current phase")).toBeInTheDocument();

    await user.click(phase2Radio);
    expect(phase2Radio).toBeChecked();
    expect(screen.getByText("-RM 49.50")).toBeInTheDocument();
    expect(screen.queryByText("Current phase")).not.toBeInTheDocument();

    await user.click(phase3Radio);
    expect(phase3Radio).toBeChecked();
    expect(screen.getByText("-RM 61.90")).toBeInTheDocument();
  });

  it("auto-selects Phase 2 by default starting June 2028", async () => {
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(new Date("2028-06-01T00:00:00+08:00"));

    const user = userEvent.setup();
    render(<SalaryCalculator />);

    await user.click(screen.getByText(/Lindung24 protection/i));

    expect(
      screen.getByRole("radio", { name: "Phase 2 (1.00%)" }),
    ).toBeChecked();
    expect(screen.getByText("-RM 49.50")).toBeInTheDocument();
    expect(screen.getByText("Current phase")).toBeInTheDocument();
  });

  it("auto-selects Phase 3 by default starting June 2031", async () => {
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(new Date("2031-06-01T00:00:00+08:00"));

    const user = userEvent.setup();
    render(<SalaryCalculator />);

    await user.click(screen.getByText(/Lindung24 protection/i));

    expect(
      screen.getByRole("radio", { name: "Phase 3 (1.25%)" }),
    ).toBeChecked();
    expect(screen.getByText("-RM 61.90")).toBeInTheDocument();
    expect(screen.getByText("Current phase")).toBeInTheDocument();
  });

  it("keeps monthly allowances unchecked by default and shows live tax-exempt vs taxable summary when enabled", async () => {
    const user = userEvent.setup();
    render(<SalaryCalculator />);

    expect(
      screen.getByRole("checkbox", { name: /include monthly allowances/i }),
    ).not.toBeChecked();
    expect(
      screen.queryByLabelText(/petrol, travel & toll/i),
    ).not.toBeInTheDocument();

    await user.click(
      screen.getByRole("checkbox", { name: /include monthly allowances/i }),
    );

    const travelInput = screen.getByLabelText(/petrol, travel & toll/i);
    expect(travelInput).toBeInTheDocument();
    expect(
      screen.getByLabelText(/childcare \/ elderly care/i),
    ).toBeInTheDocument();
    expect(screen.getByLabelText(/parking allowance/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/meal allowance/i)).toBeInTheDocument();
    expect(
      screen.getByLabelText(/broadband & phone bills/i),
    ).toBeInTheDocument();
    expect(
      screen.getByLabelText(/other taxable allowances/i),
    ).toBeInTheDocument();

    // RM 700 travel -> RM 500 tax-exempt cap, RM 200 taxable excess
    fireEvent.change(travelInput, { target: { value: "700" } });

    expect(screen.getByText("+RM 700.00")).toBeInTheDocument();
    expect(screen.getAllByText("RM 500.00").length).toBeGreaterThan(0);
    expect(screen.getAllByText("RM 200.00").length).toBeGreaterThan(0);
  });

  it("rejects negative allowance values while enabled and ignores them once unchecked", async () => {
    const user = userEvent.setup();
    render(<SalaryCalculator />);

    const allowancesCheckbox = screen.getByRole("checkbox", {
      name: /include monthly allowances/i,
    });
    await user.click(allowancesCheckbox);

    fireEvent.change(screen.getByLabelText(/meal allowance/i), {
      target: { value: "-100" },
    });

    expect(
      await screen.findByText(/Allowance amount cannot be negative/i),
    ).toBeInTheDocument();
    expect(screen.queryByText(/Employee Breakdown/i)).not.toBeInTheDocument();

    await user.click(allowancesCheckbox);
    expect(screen.getByText(/Employee Breakdown/i)).toBeInTheDocument();
  });

  it("shows annualised projection when accordion is expanded", async () => {
    const user = userEvent.setup();
    render(<SalaryCalculator />);

    await user.click(
      screen.getByRole("button", { name: /Annualised Projection/i }),
    );

    expect(screen.getAllByText("Annual net take-home").length).toBeGreaterThan(
      0,
    );
    expect(screen.getByText("Annual employer cost")).toBeInTheDocument();
  });

  it("shows validation error live for negative salary", async () => {
    render(<SalaryCalculator />);

    const salaryInput = screen.getByLabelText(/Gross monthly salary/i);
    fireEvent.change(salaryInput, { target: { value: "-1000" } });

    expect(
      await screen.findByText(/Gross monthly salary must be greater than zero/i),
    ).toBeInTheDocument();
    expect(screen.queryByText(/Employee Breakdown/i)).not.toBeInTheDocument();
  });

  it("recalculates live when gross salary changes", () => {
    render(<SalaryCalculator />);

    const salaryInput = screen.getByLabelText(/Gross monthly salary/i);
    fireEvent.change(salaryInput, { target: { value: "7500" } });

    const grossValues = screen.getAllByText(/7,\s*500/i);
    expect(grossValues.length).toBeGreaterThan(0);
  });
});
