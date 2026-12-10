import React from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it } from "vitest";

import { CarLoanCalculator } from "@/features/car-loan";

describe("CarLoanCalculator", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it("shows live loan summary immediately on load with default variable rate", () => {
    render(<CarLoanCalculator />);

    expect(screen.getByText(/loan summary/i)).toBeInTheDocument();
    expect(
      screen.getByLabelText(/annual interest rate \(eir\)/i),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("img", { name: /total repayment breakdown/i }),
    ).toBeInTheDocument();
    expect(
      screen.queryByText(/^early settlement estimate$/i),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByLabelText(/early settlement month/i),
    ).not.toBeInTheDocument();
  });

  it("clears stale results immediately when an input fails validation", async () => {
    render(<CarLoanCalculator />);

    expect(screen.getByText(/loan summary/i)).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText(/vehicle price/i), {
      target: { value: "50000" },
    });
    fireEvent.change(screen.getByLabelText(/down payment/i), {
      target: { value: "60000" },
    });

    expect(
      await screen.findByText(/down payment cannot exceed vehicle price/i),
    ).toBeInTheDocument();
    expect(screen.queryByText(/loan summary/i)).not.toBeInTheDocument();
    expect(screen.getByText(/check your inputs/i)).toBeInTheDocument();
  });

  it("restores default inputs and live summary on reset", async () => {
    const user = userEvent.setup();

    render(<CarLoanCalculator />);

    fireEvent.change(screen.getByLabelText(/vehicle price/i), {
      target: { value: "120000" },
    });
    expect(screen.getByLabelText(/vehicle price/i)).toHaveValue("120000");

    await user.click(screen.getByRole("button", { name: /reset inputs/i }));

    expect(screen.getByLabelText(/vehicle price/i)).toHaveValue("90,000");
    expect(screen.getByText(/loan summary/i)).toBeInTheDocument();
  });

  it("shows the early settlement estimate live once the toggle is enabled", async () => {
    const user = userEvent.setup();

    render(<CarLoanCalculator />);

    await user.click(
      screen.getByLabelText(/i want to check an early settlement estimate/i),
    );

    expect(
      screen.getByLabelText(/early settlement month/i),
    ).toBeInTheDocument();
    expect(screen.getByText(/^early settlement estimate$/i)).toBeInTheDocument();
  });

  it("switches to the fixed-rate option and shows the flat annual interest rate field", async () => {
    const user = userEvent.setup();

    render(<CarLoanCalculator />);

    await user.click(
      screen.getByRole("radio", {
        name: /fixed rate \(rule of 78, legacy\)/i,
      }),
    );

    expect(
      screen.getByLabelText(/flat annual interest rate/i),
    ).toBeInTheDocument();
  });

  it("shows validation guidance when down payment exceeds vehicle price", async () => {
    render(<CarLoanCalculator />);

    fireEvent.change(screen.getByLabelText(/vehicle price/i), {
      target: { value: "50000" },
    });
    fireEvent.change(screen.getByLabelText(/down payment/i), {
      target: { value: "60000" },
    });

    expect(
      await screen.findByText(/down payment cannot exceed vehicle price/i),
    ).toBeInTheDocument();
  });

  it("ignores an invalid early settlement month once early settlement is turned off", async () => {
    const user = userEvent.setup();
    render(<CarLoanCalculator />);

    const checkbox = screen.getByLabelText(
      /i want to check an early settlement estimate/i,
    );
    await user.click(checkbox);

    fireEvent.change(screen.getByLabelText(/early settlement month/i), {
      target: { value: "0" },
    });
    expect(screen.queryByText(/loan summary/i)).not.toBeInTheDocument();

    await user.click(checkbox);

    expect(screen.getByText(/loan summary/i)).toBeInTheDocument();
  });

  it("shows live OTR price and total financing and recalculates when insurance and road tax fees are entered", async () => {
    const user = userEvent.setup();
    render(<CarLoanCalculator />);

    const otrOutput = screen.getByLabelText(/otr price \(on-the-road\)/i);
    const totalFinancingOutput = screen.getByLabelText(
      /total financing \/ loan/i,
    );

    expect(otrOutput).toHaveTextContent(/rm\s+90,000\.00/i);
    expect(totalFinancingOutput).toHaveTextContent(/rm\s+80,000\.00/i);

    fireEvent.change(screen.getByLabelText(/insurance, road tax & otr fees/i), {
      target: { value: "3500" },
    });

    expect(otrOutput).toHaveTextContent(/rm\s+93,500\.00/i);
    expect(totalFinancingOutput).toHaveTextContent(/rm\s+83,500\.00/i);

    // Down payment 10% preset now computes against the RM 93,500 OTR price (RM 9,350)
    await user.click(screen.getByRole("button", { name: "10%" }));
    expect(screen.getByLabelText(/down payment/i)).toHaveValue("9,350");
    expect(totalFinancingOutput).toHaveTextContent(/rm\s+84,150\.00/i);

    await user.click(screen.getByRole("button", { name: /reset inputs/i }));
    expect(
      screen.getByLabelText(/insurance, road tax & otr fees/i),
    ).toHaveValue("0");
    expect(otrOutput).toHaveTextContent(/rm\s+90,000\.00/i);
    expect(totalFinancingOutput).toHaveTextContent(/rm\s+80,000\.00/i);
  });

  it("rejects negative insurance and road tax fees in vehicle-price mode and ignores them in direct principal mode", async () => {
    const user = userEvent.setup();
    render(<CarLoanCalculator />);

    fireEvent.change(screen.getByLabelText(/insurance, road tax & otr fees/i), {
      target: { value: "-500" },
    });

    expect(
      await screen.findByText(
        /insurance, road tax & otr fees cannot be negative/i,
      ),
    ).toBeInTheDocument();
    expect(screen.queryByText(/loan summary/i)).not.toBeInTheDocument();

    await user.click(
      screen.getByRole("radio", { name: /financed principal directly/i }),
    );

    expect(screen.getByText(/loan summary/i)).toBeInTheDocument();
  });

  it("allows the hero settlement badge to wrap within narrow containers", () => {
    render(<CarLoanCalculator />);

    const badge = screen.getByText(
      /outstanding-balance settlement \(reducing balance\)/i,
    );

    expect(badge).toHaveClass("max-w-full", "break-words");
    expect(badge).not.toHaveClass("shrink-0");
  });
});
