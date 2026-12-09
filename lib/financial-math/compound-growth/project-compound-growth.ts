import type {
  CompoundInterestProjection,
  CompoundInterestSummary,
  CompoundingFrequency,
} from "@/features/compound-interest/types/compound-interest";

interface ProjectCompoundGrowthParams {
  annualRate: number;
  durationYears: number;
  compoundingFrequency: CompoundingFrequency;
  monthlyContribution: number;
  startingPrincipal: number;
}

const periodsPerYearByFrequency: Record<CompoundingFrequency, number> = {
  annually: 1,
  quarterly: 4,
  monthly: 12,
};

export function projectCompoundGrowth({
  annualRate,
  durationYears,
  compoundingFrequency,
  monthlyContribution,
  startingPrincipal,
}: ProjectCompoundGrowthParams): CompoundInterestSummary {
  const periodsPerYear = periodsPerYearByFrequency[compoundingFrequency];
  const totalPeriods = Math.floor(durationYears * periodsPerYear);
  const periodicRate = annualRate / 100 / periodsPerYear;
  const contributionMonthsPerPeriod = 12 / periodsPerYear;
  // Equivalent monthly rate that reproduces `(1 + periodicRate)` over one
  // compounding period, so balances are never double-compounded when monthly
  // contributions are enabled.
  const effectiveMonthlyRate =
    periodicRate === 0
      ? 0
      : (1 + periodicRate) ** (1 / contributionMonthsPerPeriod) - 1;

  let currentBalance = startingPrincipal;
  let totalContributions = startingPrincipal;
  const projection: CompoundInterestProjection[] = [];

  if (totalPeriods === 0) {
    return {
      finalProjectedBalance: startingPrincipal,
      totalContributions,
      totalGrowth: 0,
      projection: [
        {
          period: 0,
          year: 0,
          totalContributions,
          totalGrowth: 0,
          endingBalance: startingPrincipal,
        },
      ],
    };
  }

  for (let period = 1; period <= totalPeriods; period += 1) {
    if (monthlyContribution > 0) {
      for (
        let contributionIndex = 0;
        contributionIndex < contributionMonthsPerPeriod;
        contributionIndex += 1
      ) {
        currentBalance *= 1 + effectiveMonthlyRate;
        currentBalance += monthlyContribution;
        totalContributions += monthlyContribution;
      }
    } else {
      currentBalance *= 1 + periodicRate;
    }

    projection.push({
      period,
      year: period / periodsPerYear,
      totalContributions,
      totalGrowth: currentBalance - totalContributions,
      endingBalance: currentBalance,
    });
  }

  return {
    finalProjectedBalance: currentBalance,
    totalContributions,
    totalGrowth: currentBalance - totalContributions,
    projection,
  };
}
