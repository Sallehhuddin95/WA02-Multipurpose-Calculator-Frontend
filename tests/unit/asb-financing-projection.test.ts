import { describe, expect, it } from "vitest";

import { projectAsbFinancing } from "@/features/asb-financing/services/project-asb-financing";

describe("projectAsbFinancing", () => {
  it("keeps compounding ahead of direct ASB when dividend exceeds financing rate (ASNB monthly balance averaging)", () => {
    const result = projectAsbFinancing({
      financingPrincipal: 50000,
      financingTenureYears: 10,
      annualFinancingRate: 5.0,
      annualDividendRate: 5.5,
      annualSideInvestmentReturnRate: 5.5,
      analysisHorizonYears: 10,
    });

    const compounding = result.strategies.compounding;
    const direct = result.strategies["direct-contribution"];
    const offset = result.strategies["dividend-offset"];

    // Compounding: 50,000 * 1.055^10 = 85,407.22; total committed = 63,639.31
    expect(compounding.finalAsbValue).toBeCloseTo(85407.22, 2);
    expect(compounding.netPosition).toBeCloseTo(85407.22, 2);
    expect(compounding.netProfit).toBeCloseTo(
      compounding.netPosition - compounding.totalCashCommitted,
      2,
    );

    // Direct ASB uses ASNB 5.5/12 monthly balance averaging (84,003.38)
    expect(direct.finalAsbValue).toBeCloseTo(84003.38, 2);
    expect(direct.netProfit).toBeCloseTo(direct.cumulativeDividends, 2);
    expect(compounding.netPosition).toBeGreaterThan(direct.netPosition);
    expect(result.leadingStrategyId).toBe("compounding");

    // All three strategies commit identical total monthly cash
    expect(compounding.totalCashCommitted).toBeCloseTo(
      direct.totalCashCommitted,
      2,
    );
    expect(offset.totalCashCommitted).toBeCloseTo(
      compounding.totalCashCommitted,
      2,
    );
    expect(
      offset.cumulativeUserCashOutflow +
        offset.cumulativeSideInvestmentContributions,
    ).toBeCloseTo(offset.totalCashCommitted, 2);
  });

  it("includes unspent dividend reserve (including final year dividend and surplus) in dividend-offset net position", () => {
    // 30-year tenure where annual dividend (RM 13,000) exceeds annual instalments (~RM 12,160)
    const result = projectAsbFinancing({
      financingPrincipal: 200000,
      financingTenureYears: 30,
      annualFinancingRate: 4.5,
      annualDividendRate: 6.5,
      annualSideInvestmentReturnRate: 5.5,
      analysisHorizonYears: 30,
    });

    const offset = result.strategies["dividend-offset"];

    // Reserve holds cumulative excess plus final year's dividend (~RM 37,347)
    expect(offset.unspentDividendReserve).toBeGreaterThan(35000);
    // Accounting identity: netPosition = surrenderValue + sideInvestment + unspentReserve
    expect(offset.netPosition).toBeCloseTo(
      offset.surrenderValue +
        offset.finalSideInvestmentValue +
        offset.unspentDividendReserve,
      2,
    );
    expect(offset.netProfit).toBeCloseTo(
      offset.netPosition - offset.totalCashCommitted,
      2,
    );
  });

  it("ranks direct ASB first when financing rate exceeds dividend rate", () => {
    const result = projectAsbFinancing({
      financingPrincipal: 50000,
      financingTenureYears: 10,
      annualFinancingRate: 6.0,
      annualDividendRate: 4.0,
      annualSideInvestmentReturnRate: 4.0,
      analysisHorizonYears: 10,
    });

    expect(result.leadingStrategyId).toBe("direct-contribution");
    expect(result.strategies["direct-contribution"].netProfit).toBeGreaterThan(
      result.strategies.compounding.netProfit,
    );
  });

  it("ranks dividend offset first when side investment return materially beats ASB dividend", () => {
    const result = projectAsbFinancing({
      financingPrincipal: 100000,
      financingTenureYears: 20,
      annualFinancingRate: 4.5,
      annualDividendRate: 5.0,
      annualSideInvestmentReturnRate: 10.0,
      analysisHorizonYears: 20,
    });

    expect(result.leadingStrategyId).toBe("dividend-offset");
    expect(result.strategies["dividend-offset"].netProfit).toBeGreaterThan(
      result.strategies.compounding.netProfit,
    );
  });
});
