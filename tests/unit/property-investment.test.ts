import { describe, expect, it } from "vitest";

import {
  calculateMalaysiaMotStampDuty,
  projectPropertyInvestment,
} from "@/features/property-investment/services/project-property-investment";
import type { PropertyInvestmentFormValues } from "@/features/property-investment/types/property-investment";

function makeValues(
  overrides: Partial<PropertyInvestmentFormValues> = {},
): PropertyInvestmentFormValues {
  return {
    purchasePrice: 450000,
    inputMode: "down-payment",
    downPayment: 45000,
    loanPrincipal: 405000,
    annualFinancingRate: 4,
    financingTenureYears: 35,
    holdingPeriodYears: 10,
    monthlyRent: 1800,
    occupancyRatePercent: 90,
    monthlyMaintenanceAllowance: 250,
    monthlySinkingFund: 50,
    annualCukaiTaksiran: 500,
    annualCukaiTanahOrPetak: 200,
    annualIndahWaterCost: 120,
    annualRepairAllowance: 400,
    annualFireInsurance: 100,
    annualOtherCosts: 0,
    insuranceType: "mrtt",
    mrttPaymentTreatment: "upfront",
    mrttCost: 15000,
    annualMlttCost: 0,
    oneOffCostsEnabled: false,
    motStampDuty: undefined,
    renovationAndFurnishingCost: 0,
    otherOneOffCosts: 0,
    exitValueMode: "appreciation-rate",
    annualAppreciationRate: 3,
    expectedExitPrice: 550000,
    reitInitialCapital: 90000,
    reitAnnualReturnRate: 6,
    ...overrides,
  };
}

describe("calculateMalaysiaMotStampDuty", () => {
  it.each([
    { price: 0, expected: 0 },
    { price: -50000, expected: 0 },
    { price: 100000, expected: 1000 },
    { price: 300000, expected: 5000 },
    { price: 450000, expected: 8000 },
    { price: 500000, expected: 9000 },
    { price: 700000, expected: 15000 },
    { price: 1000000, expected: 24000 },
    { price: 1250000, expected: 34000 },
  ])(
    "calculates progressive MOT stamp duty for RM $price as RM $expected",
    ({ price, expected }) => {
      expect(calculateMalaysiaMotStampDuty(price)).toBe(expected);
    },
  );
});

describe("projectPropertyInvestment one-off upfront costs", () => {
  it("ignores one-off upfront costs when oneOffCostsEnabled is false", () => {
    const baseline = projectPropertyInvestment(makeValues());
    const disabled = projectPropertyInvestment(
      makeValues({
        oneOffCostsEnabled: false,
        motStampDuty: 9000,
        renovationAndFurnishingCost: 30000,
        otherOneOffCosts: 5000,
      }),
    );

    expect(disabled.property.oneOffUpfrontCosts).toBe(0);
    expect(disabled.property.cumulativeUserCashOutflow).toBe(
      baseline.property.cumulativeUserCashOutflow,
    );
    expect(disabled.property.netReturn).toBe(baseline.property.netReturn);
  });

  it("auto-calculates MOT by default when enabled and adds renovation and other one-off costs to upfront outflow", () => {
    const baseline = projectPropertyInvestment(
      makeValues({ purchasePrice: 500000, downPayment: 50000 }),
    );
    const withOneOff = projectPropertyInvestment(
      makeValues({
        purchasePrice: 500000,
        downPayment: 50000,
        oneOffCostsEnabled: true,
        motStampDuty: undefined,
        renovationAndFurnishingCost: 25000,
        otherOneOffCosts: 3500,
      }),
    );

    // Auto MOT on RM 500,000 = RM 9,000 + RM 25,000 reno + RM 3,500 other = RM 37,500
    expect(withOneOff.property.oneOffUpfrontCosts).toBe(37500);
    expect(withOneOff.property.cumulativeUserCashOutflow).toBeCloseTo(
      baseline.property.cumulativeUserCashOutflow + 37500,
      2,
    );
    expect(withOneOff.property.netReturn).toBeCloseTo(
      baseline.property.netReturn - 37500,
      2,
    );
    // Does not alter loan principal, monthly instalment, or REIT monthly contributions.
    expect(withOneOff.property.loanPrincipal).toBe(
      baseline.property.loanPrincipal,
    );
    expect(withOneOff.property.monthlyInstalment).toBe(
      baseline.property.monthlyInstalment,
    );
    expect(
      withOneOff.reitStrategies["instalment-and-costs-matched"]
        .monthlyContribution,
    ).toBe(
      baseline.reitStrategies["instalment-and-costs-matched"]
        .monthlyContribution,
    );
  });

  it("supports Free MOT (RM 0) alongside POC/POT in other one-off costs and custom MOT overrides", () => {
    const freeMot = projectPropertyInvestment(
      makeValues({
        purchasePrice: 500000,
        oneOffCostsEnabled: true,
        motStampDuty: 0,
        renovationAndFurnishingCost: 20000,
        otherOneOffCosts: 2500,
      }),
    );
    const customMot = projectPropertyInvestment(
      makeValues({
        purchasePrice: 500000,
        oneOffCostsEnabled: true,
        motStampDuty: 4500,
        renovationAndFurnishingCost: 20000,
        otherOneOffCosts: 2500,
      }),
    );

    expect(freeMot.property.oneOffUpfrontCosts).toBe(22500);
    expect(customMot.property.oneOffUpfrontCosts).toBe(27000);
  });
});
