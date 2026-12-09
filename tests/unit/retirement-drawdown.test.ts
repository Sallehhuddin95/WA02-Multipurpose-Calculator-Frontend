import { describe, expect, it } from "vitest";

import { createRetirementDrawdownFormSchema } from "@/features/retirement-fund/schemas/retirement-fund-form";
import { projectRetirementDrawdown } from "@/features/retirement-fund/services/project-retirement-drawdown";
import type { RetirementDrawdownFormValues } from "@/features/retirement-fund/types/retirement-fund";
import { createTranslator } from "@/lib/i18n/messages";

const baseDrawdown: RetirementDrawdownFormValues = {
  startingBalance: 360000,
  otherInvestments: 0,
  lumpSumWithdrawal: 0,
  monthlyWithdrawal: 3000,
  postRetirementAnnualReturnRate: 5,
};

describe("projectRetirementDrawdown", () => {
  it("keeps identical drawdown when otherInvestments is omitted or zero", () => {
    const { otherInvestments: _, ...omitted } = baseDrawdown;
    void _;

    const omittedResult = projectRetirementDrawdown(omitted);
    const zeroResult = projectRetirementDrawdown(baseDrawdown);

    expect(omittedResult.totalStartingFund).toBe(360000);
    expect(omittedResult.fullyWithdrawn.depletedAtMonth).toBe(120);
    expect(omittedResult).toEqual(zeroResult);
  });

  it("combines EPF startingBalance and otherInvestments to extend fund longevity in both scenarios", () => {
    const epfOnly = projectRetirementDrawdown(baseDrawdown);
    const combined = projectRetirementDrawdown({
      ...baseDrawdown,
      otherInvestments: 180000,
    });

    // Combined fund = RM 540,000 at RM 3,000/month -> 180 months (15 years) fully withdrawn
    expect(combined.totalStartingFund).toBe(540000);
    expect(combined.fullyWithdrawn.depletedAtMonth).toBe(180);
    expect(combined.fullyWithdrawn.depletionYears).toBe(15);
    expect(combined.fullyWithdrawn.depletionRemainingMonths).toBe(0);

    // Stays invested lasts significantly longer (or does not deplete within 100 years)
    const combinedStaysMonths =
      combined.staysInvested.depletedAtMonth ?? Number.POSITIVE_INFINITY;
    const epfOnlyStaysMonths =
      epfOnly.staysInvested.depletedAtMonth ?? Number.POSITIVE_INFINITY;
    expect(combinedStaysMonths).toBeGreaterThan(epfOnlyStaysMonths);
  });

  it("matches running a single combined startingBalance with the same total fund", () => {
    const combined = projectRetirementDrawdown({
      startingBalance: 400000,
      otherInvestments: 200000,
      lumpSumWithdrawal: 50000,
      monthlyWithdrawal: 3500,
      postRetirementAnnualReturnRate: 5,
    });
    const singlePool = projectRetirementDrawdown({
      startingBalance: 600000,
      otherInvestments: 0,
      lumpSumWithdrawal: 50000,
      monthlyWithdrawal: 3500,
      postRetirementAnnualReturnRate: 5,
    });

    expect(combined).toEqual(singlePool);
  });
});

describe("createRetirementDrawdownFormSchema", () => {
  const schema = createRetirementDrawdownFormSchema(createTranslator("en"));

  it("defaults missing otherInvestments to 0 for legacy persisted v1 payloads", () => {
    const { otherInvestments: _, ...legacyPayload } = baseDrawdown;
    void _;

    const parsed = schema.safeParse(legacyPayload);

    expect(parsed.success).toBe(true);
    if (parsed.success) {
      expect(parsed.data.otherInvestments).toBe(0);
    }
  });

  it("rejects negative otherInvestments", () => {
    const parsed = schema.safeParse({
      ...baseDrawdown,
      otherInvestments: -1000,
    });

    expect(parsed.success).toBe(false);
    if (!parsed.success) {
      expect(parsed.error.issues[0]?.path).toEqual(["otherInvestments"]);
    }
  });
});
