import React from "react";
import { render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { CarLoanCalculator } from "@/features/car-loan";
import { I18nProvider } from "@/lib/i18n/I18nProvider";

vi.mock("next/navigation", () => ({
  useRouter: () => ({ refresh: vi.fn() }),
}));

describe("Calculator i18n", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it("renders Malay labels and live results when the provider locale is Malay", () => {
    render(
      <I18nProvider initialLocale="ms">
        <CarLoanCalculator />
      </I18nProvider>,
    );

    expect(screen.getByText("Kiraan automatik")).toBeInTheDocument();
    expect(screen.getAllByText("Ansuran bulanan").length).toBeGreaterThan(0);
    expect(screen.getByText("Ringkasan Pinjaman")).toBeInTheDocument();
  });

  it("renders English labels and live results by default without a provider", () => {
    render(<CarLoanCalculator />);

    expect(screen.getByText("Updates live")).toBeInTheDocument();
    expect(screen.getAllByText("Monthly instalment").length).toBeGreaterThan(0);
    expect(screen.getByText("Loan Summary")).toBeInTheDocument();
  });
});
