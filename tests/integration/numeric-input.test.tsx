import React, { useState } from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";

import { NumericInput } from "@/components/NumericInput";

function ControlledHarness({
  initial = 90000,
  formatThousands = false,
  prefix,
  suffix,
  presets,
}: {
  initial?: number;
  formatThousands?: boolean;
  prefix?: string;
  suffix?: string;
  presets?: readonly { label: string; value: number }[];
}) {
  const [value, setValue] = useState(initial);

  return (
    <div>
      <label htmlFor="amount">Amount</label>
      <NumericInput
        id="amount"
        value={value}
        onValueChange={setValue}
        formatThousands={formatThousands}
        prefix={prefix}
        suffix={suffix}
        presets={presets}
      />
      <output data-testid="model">{value}</output>
    </div>
  );
}

function getInput() {
  return screen.getByLabelText(/amount/i) as HTMLInputElement;
}

describe("NumericInput", () => {
  it("shows an empty field instead of zero after clearing", () => {
    render(<ControlledHarness />);

    fireEvent.change(getInput(), { target: { value: "" } });

    expect(getInput().value).toBe("");
    expect(screen.getByTestId("model")).toHaveTextContent("0");
  });

  it("starts fresh when typing after clearing", () => {
    render(<ControlledHarness />);
    fireEvent.change(getInput(), { target: { value: "" } });

    fireEvent.change(getInput(), { target: { value: "6" } });

    expect(getInput().value).toBe("6");
    expect(screen.getByTestId("model")).toHaveTextContent("6");
  });

  it("keeps the typed text while syncing the numeric model", () => {
    render(<ControlledHarness initial={0} />);

    fireEvent.change(getInput(), { target: { value: "06" } });

    expect(getInput().value).toBe("06");
    expect(screen.getByTestId("model")).toHaveTextContent("6");
  });

  it("formats thousands when unfocused and parses comma-formatted paste input", () => {
    render(<ControlledHarness initial={90000} formatThousands prefix="RM" />);

    expect(getInput().value).toBe("90,000");

    fireEvent.focus(getInput());
    expect(getInput().value).toBe("90000");

    fireEvent.change(getInput(), { target: { value: "450,000" } });
    expect(screen.getByTestId("model")).toHaveTextContent("450000");

    fireEvent.blur(getInput());
    expect(getInput().value).toBe("450,000");
  });

  it("applies preset values when a preset chip is clicked", async () => {
    const user = userEvent.setup();
    render(
      <ControlledHarness
        initial={10000}
        formatThousands
        presets={[
          { label: "RM 10k", value: 10000 },
          { label: "RM 50k", value: 50000 },
        ]}
      />,
    );

    await user.click(screen.getByRole("button", { name: "RM 50k" }));

    expect(screen.getByTestId("model")).toHaveTextContent("50000");
    expect(getInput().value).toBe("50,000");
  });
});
