import { describe, expect, it } from "vitest";

import { projectCompoundGrowth } from "@/lib/financial-math/compound-growth/project-compound-growth";

describe("projectCompoundGrowth", () => {
  it("projects principal-only growth for annual compounding", () => {
    const summary = projectCompoundGrowth({
      annualRate: 10,
      durationYears: 2,
      compoundingFrequency: "annually",
      monthlyContribution: 0,
      startingPrincipal: 1000,
    });

    expect(summary.totalContributions).toBe(1000);
    expect(summary.finalProjectedBalance).toBeCloseTo(1210, 2);
    expect(summary.totalGrowth).toBeCloseTo(210, 2);
  });

  it("matches exact textbook future value with monthly contributions under monthly compounding (no double compounding)", () => {
    // RM 10,000 principal + RM 250/mo at 6% APR compounded monthly for 10 years:
    // 10000 * 1.005^120 + 250 * (1.005^120 - 1) / 0.005 = 59,163.80
    const summary = projectCompoundGrowth({
      annualRate: 6,
      durationYears: 10,
      compoundingFrequency: "monthly",
      monthlyContribution: 250,
      startingPrincipal: 10000,
    });

    expect(summary.totalContributions).toBe(40000);
    expect(summary.finalProjectedBalance).toBeCloseTo(59163.8, 2);
    expect(summary.totalGrowth).toBeCloseTo(19163.8, 2);
    expect(summary.projection).toHaveLength(120);
  });

  it("matches exact textbook future value for zero principal with monthly contributions", () => {
    // 100 * ((1.01^12 - 1) / 0.01) = 1268.2503
    const summary = projectCompoundGrowth({
      annualRate: 12,
      durationYears: 1,
      compoundingFrequency: "monthly",
      monthlyContribution: 100,
      startingPrincipal: 0,
    });

    expect(summary.totalContributions).toBe(1200);
    expect(summary.finalProjectedBalance).toBeCloseTo(1268.25, 2);
    expect(summary.projection).toHaveLength(12);
  });

  it("keeps compounding frequency results strictly ordered (monthly > quarterly > annually)", () => {
    const base = {
      annualRate: 6,
      durationYears: 10,
      monthlyContribution: 250,
      startingPrincipal: 10000,
    };

    const monthly = projectCompoundGrowth({
      ...base,
      compoundingFrequency: "monthly",
    });
    const quarterly = projectCompoundGrowth({
      ...base,
      compoundingFrequency: "quarterly",
    });
    const annually = projectCompoundGrowth({
      ...base,
      compoundingFrequency: "annually",
    });

    expect(monthly.finalProjectedBalance).toBeGreaterThan(
      quarterly.finalProjectedBalance,
    );
    expect(quarterly.finalProjectedBalance).toBeGreaterThan(
      annually.finalProjectedBalance,
    );
    expect(annually.finalProjectedBalance).toBeGreaterThan(40000);
  });

  it("returns exact contributions with zero growth when annual rate is zero", () => {
    const summary = projectCompoundGrowth({
      annualRate: 0,
      durationYears: 5,
      compoundingFrequency: "annually",
      monthlyContribution: 200,
      startingPrincipal: 5000,
    });

    expect(summary.totalContributions).toBe(17000);
    expect(summary.finalProjectedBalance).toBeCloseTo(17000, 2);
    expect(summary.totalGrowth).toBeCloseTo(0, 2);
  });
});
