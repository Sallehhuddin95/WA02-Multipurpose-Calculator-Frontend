import React from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it } from "vitest";

import { AsbFinancingCalculator } from "@/features/asb-financing";

describe("AsbFinancingCalculator", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it("shows all three strategy comparisons live on load", () => {
    render(<AsbFinancingCalculator />);

    expect(screen.getAllByText(/compounding strategy/i).length).toBeGreaterThan(
      0,
    );
    expect(
      screen.getAllByText(/dividend-offset strategy/i).length,
    ).toBeGreaterThan(0);
    expect(screen.getAllByText(/direct asb strategy/i).length).toBeGreaterThan(
      0,
    );
    expect(
      screen.getByLabelText(/annual side-investment return rate/i),
    ).toBeInTheDocument();
    expect(screen.getAllByText(/side investment value/i).length).toBe(3);
    expect(screen.getAllByText(/surrender value/i).length).toBe(3);
    expect(screen.getByText(/not applicable/i)).toBeInTheDocument();
    expect(screen.getByText(/strategy ranking/i)).toBeInTheDocument();
    expect(screen.getByText("#1")).toBeInTheDocument();
    expect(screen.getByText(/what do these numbers mean/i)).toBeInTheDocument();
  });

  it("shows validation guidance and hides stale results when analysis horizon exceeds tenure", async () => {
    render(<AsbFinancingCalculator />);

    fireEvent.change(screen.getByLabelText(/financing tenure/i), {
      target: { value: "5" },
    });
    fireEvent.change(screen.getByLabelText(/analysis horizon/i), {
      target: { value: "8" },
    });

    expect(
      await screen.findByText(
        /analysis horizon cannot exceed the financing tenure/i,
      ),
    ).toBeInTheDocument();
    expect(screen.queryByText(/strategy ranking/i)).not.toBeInTheDocument();
    expect(screen.getByText(/check your inputs/i)).toBeInTheDocument();
  });
});
