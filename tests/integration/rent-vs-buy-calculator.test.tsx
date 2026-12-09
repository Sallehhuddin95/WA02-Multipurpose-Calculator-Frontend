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

  it("keeps one-off upfront buying costs unchecked by default, auto-calculates MOT when enabled, and supports Free MOT plus renovation and other costs", async () => {
    const user = userEvent.setup();
    render(<RentVsBuyCalculator />);

    const oneOffCheckbox = screen.getByRole("checkbox", {
      name: /include one-off upfront buying costs/i,
    });
    expect(oneOffCheckbox).not.toBeChecked();
    expect(
      screen.queryByLabelText(/^renovation & furnishing$/i),
    ).not.toBeInTheDocument();

    await user.click(oneOffCheckbox);
    expect(oneOffCheckbox).toBeChecked();

    // Default RM 500,000 home -> auto MOT RM 9,000.00
    expect(
      screen.getByRole("button", { name: /auto \(rm\s+9,000\.00\)/i }),
    ).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText(/^renovation & furnishing$/i), {
      target: { value: "30000" },
    });
    fireEvent.change(screen.getByLabelText(/^other one-off costs$/i), {
      target: { value: "5000" },
    });

    // Total one-off costs = 9,000 + 30,000 + 5,000 = 44,000; Renter Day-0 capital = 50,000 + 44,000 = 94,000
    expect(screen.getAllByText(/rm\s+44,000\.00/i).length).toBeGreaterThan(0);
    expect(
      screen.getByText(/renter day-0 capital:\s*rm\s+94,000\.00/i),
    ).toBeInTheDocument();

    await user.click(
      screen.getByRole("button", { name: /free mot \(rm 0\)/i }),
    );
    expect(screen.getAllByText(/rm\s+35,000\.00/i).length).toBeGreaterThan(0);
    expect(
      screen.getByText(/renter day-0 capital:\s*rm\s+85,000\.00/i),
    ).toBeInTheDocument();
  });

  it("rejects negative one-off buying costs while enabled and ignores them once unchecked", async () => {
    const user = userEvent.setup();
    render(<RentVsBuyCalculator />);

    const oneOffCheckbox = screen.getByRole("checkbox", {
      name: /include one-off upfront buying costs/i,
    });
    await user.click(oneOffCheckbox);

    fireEvent.change(screen.getByLabelText(/^renovation & furnishing$/i), {
      target: { value: "-1000" },
    });

    expect(
      await screen.findByText(/renovation & furnishing cost cannot be negative/i),
    ).toBeInTheDocument();
    expect(screen.queryByText(/comparison overview/i)).not.toBeInTheDocument();

    await user.click(oneOffCheckbox);

    expect(screen.getByText(/comparison overview/i)).toBeInTheDocument();
  });
});
