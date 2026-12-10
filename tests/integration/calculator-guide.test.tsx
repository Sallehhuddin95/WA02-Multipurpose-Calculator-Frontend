import React from "react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import type { AnchorHTMLAttributes, ReactNode } from "react";

import { CalculatorPageShell } from "@/components/calculator/CalculatorPageShell";
import {
  CALCULATOR_GUIDE_IDS,
  CalculatorGuideHub,
  getCalculatorGuide,
  getCalculatorGuideLabels,
} from "@/features/calculator-guide";
import { createTranslator } from "@/lib/i18n/messages";

vi.mock("next/link", () => ({
  default: function MockLink({
    href,
    children,
    ...rest
  }: {
    href: string;
    children: ReactNode;
  } & AnchorHTMLAttributes<HTMLAnchorElement>) {
    return (
      <a href={href} {...rest}>
        {children}
      </a>
    );
  },
}));

describe("CalculatorPageShell guide disclosure", () => {
  it("toggles How it works and Assumptions mutually exclusively", async () => {
    const user = userEvent.setup();
    const t = createTranslator("en");

    render(
      <CalculatorPageShell
        category="financing"
        categoryLabel={t("home.category.financing")}
        kicker={t("route.asbFinancing.kicker")}
        heading={t("route.asbFinancing.heading")}
        intro={t("route.asbFinancing.intro")}
        assumptions={t("route.asbFinancing.assumptions")}
        backLabel={t("common.backToOverview")}
        assumptionsLabel={t("common.assumptionsLabel")}
        howItWorksLabel={t("common.howItWorksLabel")}
        guide={getCalculatorGuide("asb-financing", t)}
        guideLabels={getCalculatorGuideLabels(t)}
        fullGuideHref="/guide#asb-financing"
      >
        <div>Calculator body</div>
      </CalculatorPageShell>,
    );

    const howItWorksButton = screen.getByRole("button", {
      name: /how it works/i,
    });
    const assumptionsButton = screen.getByRole("button", {
      name: /assumptions/i,
    });

    expect(howItWorksButton).toHaveAttribute("aria-expanded", "false");
    expect(assumptionsButton).toHaveAttribute("aria-expanded", "false");
    expect(
      screen.queryByText(/teknik rolling/i),
    ).not.toBeInTheDocument();

    await user.click(howItWorksButton);

    expect(howItWorksButton).toHaveAttribute("aria-expanded", "true");
    expect(assumptionsButton).toHaveAttribute("aria-expanded", "false");
    expect(screen.getByText(/teknik rolling/i)).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: /read full guide/i }),
    ).toHaveAttribute("href", "/guide#asb-financing");

    await user.click(assumptionsButton);

    expect(howItWorksButton).toHaveAttribute("aria-expanded", "false");
    expect(assumptionsButton).toHaveAttribute("aria-expanded", "true");
    expect(screen.queryByText(/teknik rolling/i)).not.toBeInTheDocument();
    expect(
      screen.getByText(/reducing-balance monthly amortized financing/i),
    ).toBeInTheDocument();
  });
});

describe("CalculatorGuideHub", () => {
  it("renders all seven calculator guides with anchors, links, and ASBF strategies in English", () => {
    const t = createTranslator("en");
    const { container } = render(<CalculatorGuideHub t={t} />);

    for (const id of CALCULATOR_GUIDE_IDS) {
      expect(container.querySelector(`#${id}`)).toBeInTheDocument();
      expect(container.querySelector(`a[href="#${id}"]`)).toBeInTheDocument();
    }

    expect(
      screen.getByText(/1\. Compounding strategy \(never touch dividends\)/i),
    ).toBeInTheDocument();
    expect(
      screen.getByText(
        /2\. Dividend-offset strategy \(Teknik Rolling \+ side investment\)/i,
      ),
    ).toBeInTheDocument();
    expect(
      screen.getByText(/3\. Direct ASB strategy \(no bank loan\)/i),
    ).toBeInTheDocument();

    const openLinks = screen.getAllByRole("link", {
      name: /open calculator/i,
    });
    expect(openLinks).toHaveLength(7);
    expect(openLinks.map((link) => link.getAttribute("href"))).toContain(
      "/asb-financing",
    );
    expect(openLinks.map((link) => link.getAttribute("href"))).toContain(
      "/rent-vs-buy",
    );
  });

  it("renders localized Malay guide copy including ASBF strategies", () => {
    const t = createTranslator("ms");
    render(<CalculatorGuideHub t={t} />);

    expect(
      screen.getByText(/cara setiap kalkulator berfungsi, dalam bahasa mudah/i),
    ).toBeInTheDocument();
    expect(
      screen.getByText(
        /2\. Strategi Dividend Offset \(Teknik Rolling \+ pelaburan sampingan\)/i,
      ),
    ).toBeInTheDocument();
    expect(
      screen.getAllByRole("link", { name: /buka kalkulator/i }),
    ).toHaveLength(7);
  });
});
