import { describe, expect, it } from "vitest";

import { createCarLoanFormSchema } from "@/features/car-loan/schemas/car-loan-form";
import { projectCarLoan } from "@/features/car-loan/services/project-car-loan";
import type { CarLoanFormValues } from "@/features/car-loan/types/car-loan";
import { createTranslator } from "@/lib/i18n/messages";

const baseValues: CarLoanFormValues = {
  inputMode: "vehicle-price",
  vehiclePrice: 90000,
  insuranceAndRoadTaxCost: 0,
  downPayment: 10000,
  financedPrincipal: 80000,
  rateMode: "variable-rate",
  fixedAnnualInterestRate: 3,
  variableAnnualInterestRate: 3.5,
  tenureYears: 7,
  earlySettlementEnabled: false,
  earlySettlementMonth: 24,
};

describe("projectCarLoan", () => {
  it("preserves vehicle price minus down payment when insurance and road tax cost is omitted or zero", () => {
    const { insuranceAndRoadTaxCost: _, ...withoutOtrField } = baseValues;
    void _;

    const omittedResult = projectCarLoan(withoutOtrField);
    const zeroResult = projectCarLoan(baseValues);

    expect(omittedResult.otrPrice).toBe(90000);
    expect(omittedResult.insuranceAndRoadTaxCost).toBe(0);
    expect(omittedResult.loanSummary.financedPrincipal).toBe(80000);
    expect(omittedResult).toEqual(zeroResult);
  });

  it("adds first-year insurance, road tax, and OTR fees into OTR price and financed principal under variable rate", () => {
    const withOtr = projectCarLoan({
      ...baseValues,
      insuranceAndRoadTaxCost: 3500,
    });

    const equivalentDirect = projectCarLoan({
      ...baseValues,
      inputMode: "financed-principal",
      financedPrincipal: 83500,
    });

    expect(withOtr.otrPrice).toBe(93500);
    expect(withOtr.insuranceAndRoadTaxCost).toBe(3500);
    expect(withOtr.loanSummary.financedPrincipal).toBe(83500);
    expect(withOtr.loanSummary.monthlyInstalment).toBeCloseTo(
      equivalentDirect.loanSummary.monthlyInstalment,
      6,
    );
    expect(withOtr.loanSummary.totalInterest).toBeCloseTo(
      equivalentDirect.loanSummary.totalInterest,
      6,
    );
  });

  it("applies OTR-inclusive financed principal under fixed rate and Rule of 78 early settlement", () => {
    const result = projectCarLoan({
      ...baseValues,
      insuranceAndRoadTaxCost: 3500,
      rateMode: "fixed-rate",
      fixedAnnualInterestRate: 3,
      tenureYears: 5,
      earlySettlementEnabled: true,
      earlySettlementMonth: 24,
    });

    // Principal = 90,000 + 3,500 - 10,000 = 83,500
    // Flat interest = 83,500 * 3% * 5 = 12,525
    expect(result.otrPrice).toBe(93500);
    expect(result.loanSummary.financedPrincipal).toBe(83500);
    expect(result.loanSummary.totalInterest).toBeCloseTo(12525, 2);
    expect(result.loanSummary.totalRepayableAmount).toBeCloseTo(96025, 2);
    expect(result.settlement?.rateMode).toBe("fixed-rate");
    expect(
      result.settlement?.summary.projectedSettlementAmount ?? 0,
    ).toBeGreaterThan(0);
  });

  it("ignores vehicle price and OTR add-on fees in financed-principal mode", () => {
    const result = projectCarLoan({
      ...baseValues,
      inputMode: "financed-principal",
      vehiclePrice: 90000,
      insuranceAndRoadTaxCost: 5000,
      downPayment: 10000,
      financedPrincipal: 75000,
    });

    expect(result.insuranceAndRoadTaxCost).toBe(0);
    expect(result.otrPrice).toBe(75000);
    expect(result.loanSummary.financedPrincipal).toBe(75000);
  });
});

describe("createCarLoanFormSchema", () => {
  const schema = createCarLoanFormSchema(createTranslator("en"));

  it("defaults missing insuranceAndRoadTaxCost to 0 for legacy persisted v1 payloads", () => {
    const { insuranceAndRoadTaxCost: _, ...legacyPayload } = baseValues;
    void _;

    const parsed = schema.safeParse(legacyPayload);

    expect(parsed.success).toBe(true);
    if (parsed.success) {
      expect(parsed.data.insuranceAndRoadTaxCost).toBe(0);
    }
  });

  it("validates down payment against OTR price (vehicle price plus OTR fees)", () => {
    const valid = schema.safeParse({
      ...baseValues,
      vehiclePrice: 50000,
      insuranceAndRoadTaxCost: 3000,
      downPayment: 52000,
    });
    expect(valid.success).toBe(true);

    const invalid = schema.safeParse({
      ...baseValues,
      vehiclePrice: 50000,
      insuranceAndRoadTaxCost: 3000,
      downPayment: 54000,
    });
    expect(invalid.success).toBe(false);
    if (!invalid.success) {
      expect(invalid.error.issues[0]?.path).toEqual(["downPayment"]);
    }
  });

  it("rejects negative OTR fees in vehicle-price mode but ignores them in financed-principal mode", () => {
    const invalidInVehicleMode = schema.safeParse({
      ...baseValues,
      inputMode: "vehicle-price",
      insuranceAndRoadTaxCost: -500,
    });
    expect(invalidInVehicleMode.success).toBe(false);
    if (!invalidInVehicleMode.success) {
      expect(invalidInVehicleMode.error.issues[0]?.path).toEqual([
        "insuranceAndRoadTaxCost",
      ]);
    }

    const validInDirectMode = schema.safeParse({
      ...baseValues,
      inputMode: "financed-principal",
      insuranceAndRoadTaxCost: -500,
    });
    expect(validInDirectMode.success).toBe(true);
  });
});
