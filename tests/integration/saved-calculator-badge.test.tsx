import React from "react";
import { render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it } from "vitest";

import { SavedCalculatorBadge } from "@/components/home/SavedCalculatorBadge";

describe("SavedCalculatorBadge", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it("renders nothing when no storage key is saved", () => {
    render(<SavedCalculatorBadge storageKeys={["car-loan:form:v1"]} />);

    expect(screen.queryByText(/saved inputs/i)).not.toBeInTheDocument();
  });

  it("renders the saved inputs pill when any storage key exists", async () => {
    localStorage.setItem("car-loan:form:v1", JSON.stringify({ tenureYears: 5 }));

    render(<SavedCalculatorBadge storageKeys={["car-loan:form:v1"]} />);

    await waitFor(() => {
      expect(screen.getByText(/saved inputs/i)).toBeInTheDocument();
    });
  });
});
