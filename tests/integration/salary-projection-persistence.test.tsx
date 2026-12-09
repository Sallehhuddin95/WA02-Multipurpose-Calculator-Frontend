import React from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { SalaryCalculator } from "@/features/salary-calculator";

describe("SalaryCalculator persistence", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("restores main and projection values plus live recomputed results after a refresh", async () => {
    const { unmount } = render(<SalaryCalculator />);

    fireEvent.change(screen.getByLabelText(/gross monthly salary/i), {
      target: { value: "7500" },
    });
    fireEvent.change(screen.getByLabelText(/projection years/i), {
      target: { value: "15" },
    });

    expect(
      screen.getByText(/final-year gross monthly salary/i),
    ).toBeInTheDocument();

    unmount();

    render(<SalaryCalculator />);

    expect(await screen.findByDisplayValue("7,500")).toBeInTheDocument();
    expect(screen.getByLabelText(/projection years/i)).toHaveValue("15");
    expect(
      await screen.findByText(/final-year gross monthly salary/i),
    ).toBeInTheDocument();
  });

  it("persists the selected Lindung24 phase across refresh", async () => {
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(new Date("2026-12-09T12:00:00+08:00"));

    const user = userEvent.setup();
    const { unmount } = render(<SalaryCalculator />);

    await user.click(screen.getByText(/Lindung24 protection/i));
    await user.click(screen.getByRole("radio", { name: "Phase 3 (1.25%)" }));

    expect(screen.getByText("-RM 61.90")).toBeInTheDocument();

    unmount();

    render(<SalaryCalculator />);

    expect(
      await screen.findByRole("radio", { name: "Phase 3 (1.25%)" }),
    ).toBeChecked();
    expect(screen.getByText("-RM 61.90")).toBeInTheDocument();
  });

  it("fills in the active Lindung24 phase when restoring legacy saved inputs without a phase", async () => {
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(new Date("2028-07-15T09:00:00+08:00"));

    localStorage.setItem(
      "salary-calculator:breakdown:form:v1",
      JSON.stringify({
        grossMonthlySalary: 5000,
        workerCategory: "malaysian",
        foreignWorkerEpfOptIn: false,
        lindung24OptIn: true,
        employeeEpfRate: 11,
        employerEpfRate: 13,
      }),
    );

    render(<SalaryCalculator />);

    expect(
      await screen.findByRole("radio", { name: "Phase 2 (1.00%)" }),
    ).toBeChecked();
    expect(screen.getByText("-RM 49.50")).toBeInTheDocument();
  });

  it("persists a custom foreign worker PCB rate across refresh", async () => {
    const user = userEvent.setup();
    const { unmount } = render(<SalaryCalculator />);

    await user.click(screen.getByRole("radio", { name: "Foreign worker" }));
    fireEvent.change(screen.getByLabelText(/foreign worker pcb rate/i), {
      target: { value: "12" },
    });

    expect(screen.getByText("-RM 600.00")).toBeInTheDocument();

    unmount();

    render(<SalaryCalculator />);

    expect(
      await screen.findByLabelText(/foreign worker pcb rate/i),
    ).toHaveValue("12");
    expect(screen.getByText("-RM 600.00")).toBeInTheDocument();
  });

  it("persists enabled monthly allowances and recomputes exemption breakdown across refresh", async () => {
    const user = userEvent.setup();
    const { unmount } = render(<SalaryCalculator />);

    await user.click(
      screen.getByRole("checkbox", { name: /include monthly allowances/i }),
    );
    fireEvent.change(screen.getByLabelText(/petrol, travel & toll/i), {
      target: { value: "650" },
    });

    expect(screen.getByText("+RM 650.00")).toBeInTheDocument();

    unmount();

    render(<SalaryCalculator />);

    expect(
      await screen.findByRole("checkbox", {
        name: /include monthly allowances/i,
      }),
    ).toBeChecked();
    expect(screen.getByLabelText(/petrol, travel & toll/i)).toHaveValue("650");
    expect(screen.getByText("+RM 650.00")).toBeInTheDocument();
  });
});
