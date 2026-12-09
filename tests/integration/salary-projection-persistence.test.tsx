import React from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it } from "vitest";

import { SalaryCalculator } from "@/features/salary-calculator";

describe("SalaryCalculator persistence", () => {
  beforeEach(() => {
    localStorage.clear();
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
});
