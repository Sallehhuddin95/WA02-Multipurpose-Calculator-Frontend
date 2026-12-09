import { describe, expect, it } from "vitest";

import { projectRentVsBuy } from "@/features/rent-vs-buy/services/project-rent-vs-buy";
import type { RentVsBuyFormValues } from "@/features/rent-vs-buy/types/rent-vs-buy";

function makeValues(
  overrides: Partial<RentVsBuyFormValues> = {},
): RentVsBuyFormValues {
  return {
    homePrice: 500000,
    downPaymentPercent: 10,
    annualFinancingRate: 0,
    financingTenureYears: 30,
    comparisonHorizonYears: 5,
    monthlyMaintenance: 250,
    annualCukaiTaksiran: 600,
    annualCukaiTanahOrPetak: 240,
    annualIndahWaterCost: 360,
    otherMonthlyCosts: 0,
    monthlyRent: 1200,
    annualAppreciationRate: 0,
    renterAnnualReturnRate: 0,
    ...overrides,
  };
}

describe("projectRentVsBuy", () => {
  it("computes the default calculator values into a five-year comparison", () => {
    const result = projectRentVsBuy({
      homePrice: 500000,
      downPaymentPercent: 10,
      annualFinancingRate: 4,
      financingTenureYears: 35,
      comparisonHorizonYears: 5,
      monthlyMaintenance: 250,
      annualCukaiTaksiran: 500,
      annualCukaiTanahOrPetak: 200,
      annualIndahWaterCost: 120,
      otherMonthlyCosts: 0,
      monthlyRent: 1800,
      annualAppreciationRate: 3,
      renterAnnualReturnRate: 5,
    });

    expect(result.loanPrincipal).toBeCloseTo(450000, 6);
    expect(result.monthlyEquivalentOwnershipCosts).toBeCloseTo(
      250 + (500 + 200 + 120) / 12,
      6,
    );
    expect(result.yearlyComparison).toHaveLength(5);
    expect(result.finalBuyerEquity).toBeGreaterThan(0);
    expect(result.finalRenterPortfolioValue).toBeGreaterThan(50000);
    expect(["buy", "rent", "tied"]).toContain(result.verdict);
    expect(
      result.breakEvenYear === null ||
        (result.breakEvenYear >= 1 && result.breakEvenYear <= 5),
    ).toBe(true);
  });

  it("sizes the loan principal from the home price and down payment percent", () => {
    const result = projectRentVsBuy(makeValues());

    expect(result.loanPrincipal).toBeCloseTo(500000 * 0.9, 6);
  });

  it("finances the full home price when the down payment percent is zero", () => {
    const result = projectRentVsBuy(makeValues({ downPaymentPercent: 0 }));

    expect(result.loanPrincipal).toBeCloseTo(500000, 6);
  });

  it("handles a full down payment symmetrically (buyer and renter both start with homePrice capital)", () => {
    const result = projectRentVsBuy(
      makeValues({ downPaymentPercent: 100, annualAppreciationRate: 0 }),
    );

    expect(result.loanPrincipal).toBeCloseTo(0, 6);
    expect(result.monthlyInstalment).toBeCloseTo(0, 6);
    expect(result.buyMonthlyBudget).toBeCloseTo(350, 6);
    for (const row of result.yearlyComparison) {
      expect(row.remainingLoanBalance).toBeCloseTo(0, 6);
      expect(row.buyerEquity).toBeCloseTo(500000, 6);
      expect(row.renterPortfolioValue).toBeCloseTo(500000, 6);
      expect(row.leader).toBe("tied");
    }
  });

  it("composes the buy monthly budget from instalment plus monthly ownership costs", () => {
    const result = projectRentVsBuy(makeValues());

    expect(result.monthlyInstalment).toBeCloseTo(1250, 6);
    expect(result.monthlyEquivalentOwnershipCosts).toBeCloseTo(350, 6);
    expect(result.buyMonthlyBudget).toBeCloseTo(1600, 6);
  });

  it("computes the renter investment as the positive difference between budget and rent", () => {
    const result = projectRentVsBuy(makeValues());

    expect(result.renterMonthlyInvestment).toBeCloseTo(400, 6);
  });

  it("clamps monthly renter investment to zero when rent exceeds buy budget while keeping down payment invested", () => {
    const result = projectRentVsBuy(makeValues({ monthlyRent: 2000 }));

    expect(result.renterMonthlyInvestment).toBe(0);
    // Down payment RM 50,000 stays invested (at 0% return here)
    expect(result.finalRenterPortfolioValue).toBeCloseTo(50000, 6);
    expect(
      result.yearlyComparison.every(
        (row) => Math.abs(row.renterPortfolioValue - 50000) < 1e-6,
      ),
    ).toBe(true);
  });

  it("projects buyer equity as home value minus the remaining loan balance", () => {
    const result = projectRentVsBuy(makeValues());

    const yearFive = result.yearlyComparison[4];
    expect(yearFive.remainingLoanBalance).toBeCloseTo(375000, 6);
    expect(yearFive.buyerEquity).toBeCloseTo(125000, 6);
  });

  it("compounds both upfront down payment and monthly contributions at the renter return rate", () => {
    // Initial capital = RM 50,000 (10% of 500k) + RM 400/mo at 12% annual (1% monthly) for 1 year:
    // 50000 * 1.01^12 + 400 * ((1.01^12 - 1) / 0.01) = 56341.25 + 5073.00 = 61414.25
    const result = projectRentVsBuy(
      makeValues({
        comparisonHorizonYears: 1,
        renterAnnualReturnRate: 12,
      }),
    );

    expect(result.yearlyComparison).toHaveLength(1);
    expect(result.finalRenterPortfolioValue).toBeCloseTo(61414.25, 2);
  });

  it("returns one row per year of the comparison horizon", () => {
    const result = projectRentVsBuy(makeValues({ comparisonHorizonYears: 7 }));

    expect(result.yearlyComparison).toHaveLength(7);
    expect(result.yearlyComparison.map((row) => row.year)).toEqual([
      1, 2, 3, 4, 5, 6, 7,
    ]);
  });

  it("reports the first year buyer equity reaches the portfolio as break-even", () => {
    const result = projectRentVsBuy(makeValues());

    expect(result.yearlyComparison[0].leader).toBe("buy");
    expect(result.breakEvenYear).toBe(1);
  });

  it("reports no break-even year and a rent verdict when the renter always leads", () => {
    const result = projectRentVsBuy(
      makeValues({
        homePrice: 360000,
        downPaymentPercent: 0,
        monthlyMaintenance: 0,
        annualCukaiTaksiran: 0,
        annualCukaiTanahOrPetak: 0,
        annualIndahWaterCost: 0,
        monthlyRent: 0,
        renterAnnualReturnRate: 12,
      }),
    );

    expect(result.renterMonthlyInvestment).toBeCloseTo(1000, 6);
    expect(result.breakEvenYear).toBeNull();
    expect(result.verdict).toBe("rent");
  });

  it("reports tied when equity and portfolio are exactly equal at the horizon", () => {
    const result = projectRentVsBuy(
      makeValues({
        homePrice: 360000,
        downPaymentPercent: 0,
        monthlyMaintenance: 0,
        annualCukaiTaksiran: 0,
        annualCukaiTanahOrPetak: 0,
        annualIndahWaterCost: 0,
        monthlyRent: 0,
        renterAnnualReturnRate: 0,
      }),
    );

    expect(result.yearlyComparison[0].leader).toBe("tied");
    expect(result.verdict).toBe("tied");
  });

  it("sets the verdict to the leading path at the end of the horizon", () => {
    const result = projectRentVsBuy(makeValues());

    // Year 5: buyer equity = 125,000; renter portfolio = 50,000 down payment + 24,000 monthly = 74,000
    expect(result.finalBuyerEquity).toBeCloseTo(125000, 6);
    expect(result.finalRenterPortfolioValue).toBeCloseTo(74000, 6);
    expect(result.verdict).toBe("buy");
    expect(result.verdict).toBe(result.yearlyComparison.at(-1)?.leader);
  });

  it("ignores one-off buying costs when disabled and adds them to renter initial capital when enabled", () => {
    const disabled = projectRentVsBuy(
      makeValues({
        oneOffCostsEnabled: false,
        renovationAndFurnishingCost: 30000,
        otherOneOffCosts: 5000,
      }),
    );

    expect(disabled.totalOneOffUpfrontCosts).toBe(0);
    expect(disabled.renterInitialCapital).toBeCloseTo(50000, 6);

    // Enabled on RM 500,000 home: auto MOT = 9,000 + reno 30,000 + other 5,000 = 44,000
    const enabled = projectRentVsBuy(
      makeValues({
        oneOffCostsEnabled: true,
        renovationAndFurnishingCost: 30000,
        otherOneOffCosts: 5000,
      }),
    );

    expect(enabled.totalOneOffUpfrontCosts).toBeCloseTo(44000, 2);
    expect(enabled.renterInitialCapital).toBeCloseTo(94000, 2);
    // Mortgage and buyer equity remain unchanged by one-off costs
    expect(enabled.loanPrincipal).toBeCloseTo(disabled.loanPrincipal, 6);
    expect(enabled.finalBuyerEquity).toBeCloseTo(disabled.finalBuyerEquity, 6);
    // Renter gains exactly RM 44,000 at 0% return
    expect(enabled.finalRenterPortfolioValue).toBeCloseTo(
      disabled.finalRenterPortfolioValue + 44000,
      2,
    );
  });

  it("supports Free MOT (RM 0) override when one-off buying costs are enabled", () => {
    const freeMot = projectRentVsBuy(
      makeValues({
        oneOffCostsEnabled: true,
        motStampDuty: 0,
        renovationAndFurnishingCost: 25000,
        otherOneOffCosts: 3000,
      }),
    );

    expect(freeMot.totalOneOffUpfrontCosts).toBeCloseTo(28000, 2);
    expect(freeMot.renterInitialCapital).toBeCloseTo(78000, 2);
  });
});
