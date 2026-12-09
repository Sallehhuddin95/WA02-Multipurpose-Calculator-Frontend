import React from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it } from "vitest";

import { SalaryCalculator } from "@/features/salary-calculator";

describe("SalaryCalculator salary projection", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it("renders the three increment mode controls", () => {
    render(<SalaryCalculator />);

    expect(screen.getByRole("radio", { name: "Percentage" })).toBeInTheDocument();
    expect(screen.getByRole("radio", { name: "Fixed amount" })).toBeInTheDocument();
    expect(screen.getByRole("radio", { name: "None" })).toBeInTheDocument();
  });

  it("shows and hides the conditional increment input per mode", async () => {
    const user = userEvent.setup();
    render(<SalaryCalculator />);

    expect(
      screen.queryByLabelText(/Annual increment rate/i),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByLabelText(/Fixed annual increment/i),
    ).not.toBeInTheDocument();

    await user.click(screen.getByRole("radio", { name: "Percentage" }));
    expect(screen.getByLabelText(/Annual increment rate/i)).toBeInTheDocument();
    expect(
      screen.queryByLabelText(/Fixed annual increment/i),
    ).not.toBeInTheDocument();

    await user.click(screen.getByRole("radio", { name: "Fixed amount" }));
    expect(
      screen.queryByLabelText(/Annual increment rate/i),
    ).not.toBeInTheDocument();
    expect(
      screen.getByLabelText(/Fixed annual increment/i),
    ).toBeInTheDocument();
  });

  it("adds and removes one-off increment rows", async () => {
    const user = userEvent.setup();
    render(<SalaryCalculator />);

    expect(screen.queryByLabelText(/^Year$/)).not.toBeInTheDocument();

    await user.click(
      screen.getByRole("button", { name: "Add one-off increment" }),
    );

    expect(screen.getByLabelText(/^Year$/)).toBeInTheDocument();
    expect(screen.getByLabelText(/^Type$/)).toBeInTheDocument();
    expect(screen.getByLabelText(/^Value$/)).toBeInTheDocument();

    await user.click(
      screen.getByRole("button", { name: "Remove one-off increment 1" }),
    );

    expect(screen.queryByLabelText(/^Year$/)).not.toBeInTheDocument();
  });

  it("renders live projection summary metrics and expandable yearly table immediately", async () => {
    const user = userEvent.setup();
    render(<SalaryCalculator />);

    expect(
      screen.getByText("Final-year gross monthly salary"),
    ).toBeInTheDocument();
    expect(
      screen.getByText("Final-year net monthly salary"),
    ).toBeInTheDocument();
    expect(screen.getByText("Cumulative net salary")).toBeInTheDocument();
    expect(screen.getByText("Cumulative employer cost")).toBeInTheDocument();
    expect(screen.getByText("Yearly Salary Projection")).toBeInTheDocument();

    expect(screen.queryByRole("table")).not.toBeInTheDocument();

    await user.click(
      screen.getByRole("button", { name: /show yearly projection/i }),
    );

    expect(screen.getByRole("table")).toBeInTheDocument();
  });

  it("shows validation error live when a one-off year exceeds the projection horizon", async () => {
    const user = userEvent.setup();
    render(<SalaryCalculator />);

    fireEvent.change(screen.getByLabelText(/Projection years/i), {
      target: { value: "2" },
    });
    await user.click(
      screen.getByRole("button", { name: "Add one-off increment" }),
    );
    fireEvent.change(screen.getByLabelText(/^Year$/), {
      target: { value: "5" },
    });

    expect(
      await screen.findByText(
        "Increment year cannot exceed the projection horizon.",
      ),
    ).toBeInTheDocument();
  });

  it("does not change the monthly breakdown when projection inputs change", async () => {
    const user = userEvent.setup();
    render(<SalaryCalculator />);

    const heroNetSalary = () =>
      screen.getByText("Net take-home salary").closest("section")
        ?.textContent;

    const before = heroNetSalary();

    fireEvent.change(screen.getByLabelText(/Projection years/i), {
      target: { value: "40" },
    });
    await user.click(screen.getByRole("radio", { name: "Percentage" }));
    await user.click(
      screen.getByRole("button", { name: "Add one-off increment" }),
    );

    expect(heroNetSalary()).toBe(before);
  });
});
