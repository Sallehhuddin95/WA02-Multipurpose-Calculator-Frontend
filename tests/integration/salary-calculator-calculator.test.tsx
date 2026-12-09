import React from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it } from "vitest";

import { SalaryCalculator } from "@/features/salary-calculator";

describe("SalaryCalculator", () => {
  beforeEach(() => {
    localStorage.clear();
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

  it("shows EPF opt-in toggle for foreign worker", async () => {
    const user = userEvent.setup();
    render(<SalaryCalculator />);

    await user.click(screen.getByRole("radio", { name: "Foreign worker" }));

    expect(screen.getByText(/Opt in to EPF contributions/i)).toBeInTheDocument();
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

  it("shows Lindung24 checkbox", () => {
    render(<SalaryCalculator />);

    expect(screen.getByText(/Lindung24 protection/i)).toBeInTheDocument();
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
