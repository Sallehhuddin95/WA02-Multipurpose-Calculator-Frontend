import {
  buildAmortizationSchedule,
  type AmortizationRow,
} from "@/lib/financial-math/amortization/build-amortization-schedule";
import {
  ASB_STRATEGY_IDS,
  type AsbFinancingComparisonResult,
  type AsbFinancingFormValues,
  type AsbStrategyId,
  type AsbStrategySummary,
  type AsbStrategyYearlyRow,
} from "@/features/asb-financing/types/asb-financing";

function getRemainingLoanBalanceAtMonth(
  schedule: AmortizationRow[],
  month: number,
): number {
  const row = schedule[month - 1];
  return row ? row.remainingBalance : 0;
}

interface StrategyParams {
  financingPrincipal: number;
  monthlyInstalment: number;
  dividendRate: number;
  analysisHorizonYears: number;
  amortizationSchedule: AmortizationRow[];
}

function simulateCompoundingStrategy({
  financingPrincipal,
  monthlyInstalment,
  dividendRate,
  analysisHorizonYears,
  amortizationSchedule,
}: StrategyParams): AsbStrategySummary {
  let asbBalance = financingPrincipal;
  let cumulativeDividends = 0;
  const yearlyProjection: AsbStrategyYearlyRow[] = [];

  for (let year = 1; year <= analysisHorizonYears; year += 1) {
    const dividendCredited = asbBalance * dividendRate;
    asbBalance += dividendCredited;
    cumulativeDividends += dividendCredited;

    const monthsElapsed = year * 12;
    const cumulativeUserCashOutflow = monthlyInstalment * monthsElapsed;
    const remainingLoanBalance = getRemainingLoanBalanceAtMonth(
      amortizationSchedule,
      monthsElapsed,
    );

    yearlyProjection.push({
      year,
      asbBalance,
      dividendCredited,
      sideInvestmentValue: 0,
      unspentDividendReserve: 0,
      cumulativeUserCashOutflow,
      remainingLoanBalance,
    });
  }

  const finalRow = yearlyProjection.at(-1)!;
  const totalCashCommitted = finalRow.cumulativeUserCashOutflow;
  const netPosition = finalRow.asbBalance - finalRow.remainingLoanBalance;

  return {
    finalAsbValue: finalRow.asbBalance,
    cumulativeDividends,
    finalSideInvestmentValue: 0,
    unspentDividendReserve: 0,
    cumulativeSideInvestmentContributions: 0,
    cumulativeUserCashOutflow: finalRow.cumulativeUserCashOutflow,
    totalCashCommitted,
    remainingLoanBalance: finalRow.remainingLoanBalance,
    surrenderValue: financingPrincipal - finalRow.remainingLoanBalance,
    netPosition,
    netProfit: netPosition - totalCashCommitted,
    yearlyProjection,
  };
}

interface DividendOffsetStrategyParams extends StrategyParams {
  sideInvestmentReturnRate: number;
}

function simulateDividendOffsetStrategy({
  financingPrincipal,
  monthlyInstalment,
  dividendRate,
  sideInvestmentReturnRate,
  analysisHorizonYears,
  amortizationSchedule,
}: DividendOffsetStrategyParams): AsbStrategySummary {
  const asbBalance = financingPrincipal;
  // Effective monthly rate equivalent to the annual side-investment rate so
  // monthly deposits earn time-weighted growth on an apples-to-apples annual basis.
  const monthlySideRate =
    sideInvestmentReturnRate === 0
      ? 0
      : (1 + sideInvestmentReturnRate) ** (1 / 12) - 1;

  let reserve = 0;
  let sideInvestmentBalance = 0;
  let cumulativeDividends = 0;
  let cumulativeSideInvestmentContributions = 0;
  let cumulativeUserCashOutflow = 0;
  const yearlyProjection: AsbStrategyYearlyRow[] = [];

  for (let year = 1; year <= analysisHorizonYears; year += 1) {
    for (let monthInYear = 1; monthInYear <= 12; monthInYear += 1) {
      sideInvestmentBalance *= 1 + monthlySideRate;

      const amountCoveredByReserve = Math.min(reserve, monthlyInstalment);
      const outOfPocket = monthlyInstalment - amountCoveredByReserve;
      reserve -= amountCoveredByReserve;
      cumulativeUserCashOutflow += outOfPocket;
      sideInvestmentBalance += amountCoveredByReserve;
      cumulativeSideInvestmentContributions += amountCoveredByReserve;
    }

    const dividendCredited = asbBalance * dividendRate;
    reserve += dividendCredited;
    cumulativeDividends += dividendCredited;

    const monthsElapsed = year * 12;
    const remainingLoanBalance = getRemainingLoanBalanceAtMonth(
      amortizationSchedule,
      monthsElapsed,
    );

    yearlyProjection.push({
      year,
      asbBalance,
      dividendCredited,
      sideInvestmentValue: sideInvestmentBalance,
      unspentDividendReserve: reserve,
      cumulativeUserCashOutflow,
      remainingLoanBalance,
    });
  }

  const finalRow = yearlyProjection.at(-1)!;
  const totalCashCommitted = monthlyInstalment * analysisHorizonYears * 12;
  // Include any unspent dividend reserve (including the final year's dividend)
  // so earned dividends are never lost at the end of the analysis horizon.
  const netPosition =
    finalRow.asbBalance +
    finalRow.sideInvestmentValue +
    finalRow.unspentDividendReserve -
    finalRow.remainingLoanBalance;

  return {
    finalAsbValue: finalRow.asbBalance,
    cumulativeDividends,
    finalSideInvestmentValue: finalRow.sideInvestmentValue,
    unspentDividendReserve: finalRow.unspentDividendReserve,
    cumulativeSideInvestmentContributions,
    cumulativeUserCashOutflow: finalRow.cumulativeUserCashOutflow,
    totalCashCommitted,
    remainingLoanBalance: finalRow.remainingLoanBalance,
    surrenderValue: financingPrincipal - finalRow.remainingLoanBalance,
    netPosition,
    netProfit: netPosition - totalCashCommitted,
    yearlyProjection,
  };
}

interface DirectContributionParams {
  monthlyInstalment: number;
  dividendRate: number;
  analysisHorizonYears: number;
}

function simulateDirectContributionStrategy({
  monthlyInstalment,
  dividendRate,
  analysisHorizonYears,
}: DirectContributionParams): AsbStrategySummary {
  let asbBalance = 0;
  let cumulativeDividends = 0;
  let cumulativeUserCashOutflow = 0;
  const yearlyProjection: AsbStrategyYearlyRow[] = [];

  for (let year = 1; year <= analysisHorizonYears; year += 1) {
    // ASNB monthly minimum balance average for end-of-month contributions:
    // opening balance sits all 12 months, while 12 monthly deposits average 5.5 months.
    const averageMonthlyBalance = asbBalance + 5.5 * monthlyInstalment;
    const dividendCredited = averageMonthlyBalance * dividendRate;
    const yearlyContribution = monthlyInstalment * 12;

    asbBalance += yearlyContribution + dividendCredited;
    cumulativeUserCashOutflow += yearlyContribution;
    cumulativeDividends += dividendCredited;

    yearlyProjection.push({
      year,
      asbBalance,
      dividendCredited,
      sideInvestmentValue: 0,
      unspentDividendReserve: 0,
      cumulativeUserCashOutflow,
      remainingLoanBalance: 0,
    });
  }

  const finalRow = yearlyProjection.at(-1)!;
  const totalCashCommitted = finalRow.cumulativeUserCashOutflow;

  return {
    finalAsbValue: finalRow.asbBalance,
    cumulativeDividends,
    finalSideInvestmentValue: 0,
    unspentDividendReserve: 0,
    cumulativeSideInvestmentContributions: 0,
    cumulativeUserCashOutflow: finalRow.cumulativeUserCashOutflow,
    totalCashCommitted,
    remainingLoanBalance: 0,
    surrenderValue: 0,
    netPosition: finalRow.asbBalance,
    netProfit: finalRow.asbBalance - totalCashCommitted,
    yearlyProjection,
  };
}

export function projectAsbFinancing(
  values: AsbFinancingFormValues,
): AsbFinancingComparisonResult {
  const {
    financingPrincipal,
    financingTenureYears,
    annualFinancingRate,
    annualDividendRate,
    annualSideInvestmentReturnRate,
    analysisHorizonYears,
  } = values;

  const amortization = buildAmortizationSchedule({
    principal: financingPrincipal,
    annualInterestRate: annualFinancingRate,
    tenureYears: financingTenureYears,
  });

  const monthlyInstalment = amortization.monthlyInstalment;
  const dividendRate = annualDividendRate / 100;
  const sideInvestmentReturnRate = annualSideInvestmentReturnRate / 100;

  const strategyParams: StrategyParams = {
    financingPrincipal,
    monthlyInstalment,
    dividendRate,
    analysisHorizonYears,
    amortizationSchedule: amortization.schedule,
  };

  const strategies: Record<AsbStrategyId, AsbStrategySummary> = {
    compounding: simulateCompoundingStrategy(strategyParams),
    "dividend-offset": simulateDividendOffsetStrategy({
      ...strategyParams,
      sideInvestmentReturnRate,
    }),
    "direct-contribution": simulateDirectContributionStrategy({
      monthlyInstalment,
      dividendRate,
      analysisHorizonYears,
    }),
  };

  const leadingStrategyId = (
    Object.keys(strategies) as AsbStrategyId[]
  ).reduce<AsbStrategyId>(
    (leaderId, currentId) =>
      strategies[currentId].netPosition > strategies[leaderId].netPosition
        ? currentId
        : leaderId,
    ASB_STRATEGY_IDS[0],
  );

  return {
    monthlyInstalment,
    strategies,
    leadingStrategyId,
  };
}
