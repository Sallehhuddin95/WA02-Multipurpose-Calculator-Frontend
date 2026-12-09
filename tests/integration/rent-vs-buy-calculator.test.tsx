import React from "react";
import { fireEvent, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it } from "vitest";

import { RentVsBuyCalculator } from "@/features/rent-vs-buy";

describe("RentVsBuyCalculator", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it("shows live comparison overview, verdict, and charts immediately on load", () => {
    render(<RentVsBuyCalculator />);

    expect(screen.getByText(/comparison overview/i)).toBeInTheDocument();
    expect(screen.getByText(/^verdict$/i)).toBeInTheDocument();
    expect(screen.getByText(/yearly comparison/i)).toBeInTheDocument();
    expect(
      screen.getByRole("img", { name: /buyer equity vs renter portfolio/i }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: /show yearly projection/i }),
    ).toBeInTheDocument();
  });

  it("keeps ownership costs collapsed by default and expands on click", async () => {
    const user = userEvent.setup();
    render(<RentVsBuyCalculator />);

    expect(
      screen.queryByLabelText(/maintenance \(monthly\)/i),
    ).not.toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: /ownership costs/i }));

    expect(screen.getByLabelText(/maintenance \(monthly\)/i)).toBeInTheDocument();
  });

  it("surfaces a field error live when the comparison horizon exceeds the financing tenure", async () => {
    render(<RentVsBuyCalculator />);

    fireEvent.change(screen.getByLabelText(/financing tenure/i), {
      target: { value: "5" },
    });
    fireEvent.change(screen.getByLabelText(/comparison horizon/i), {
      target: { value: "8" },
    });

    expect(
      await screen.findByText(
        /comparison horizon cannot exceed the financing tenure/i,
      ),
    ).toBeInTheDocument();
    expect(screen.queryByText(/comparison overview/i)).not.toBeInTheDocument();
  });

  it("updates the yearly table row count live when the horizon changes", async () => {
    const user = userEvent.setup();

    render(<RentVsBuyCalculator />);

    await user.click(
      screen.getByRole("button", { name: /show yearly projection/i }),
    );

    const table = screen.getByRole("table");
    expect(within(table).getAllByRole("row")).toHaveLength(6); // header + 5 years

    fireEvent.change(screen.getByLabelText(/comparison horizon/i), {
      target: { value: "3" },
    });

    expect(within(table).getAllByRole("row")).toHaveLength(4); // header + 3 years
  });
});
