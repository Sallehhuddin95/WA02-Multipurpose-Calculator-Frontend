import { buildAmortizationSchedule } from "@/lib/financial-math/amortization/build-amortization-schedule";
import { calculateFlatRateLoan } from "@/lib/financial-math/flat-rate-loans/calculate-flat-rate-loan";
import { calculateRuleOf78Settlement } from "@/lib/financial-math/rule-of-78/calculate-rule-of-78-settlement";
import type {
  CarLoanFormValues,
  CarLoanProjectionResult,
  CarLoanSummary,
} from "@/features/car-loan/types/car-loan";

function getFinancingBreakdown(values: CarLoanFormValues): {
  insuranceAndRoadTaxCost: number;
  otrPrice: number;
  financedPrincipal: number;
} {
  if (values.inputMode === "financed-principal") {
    return {
      insuranceAndRoadTaxCost: 0,
      otrPrice: values.financedPrincipal,
      financedPrincipal: values.financedPrincipal,
    };
  }

  const insuranceAndRoadTaxCost = Math.max(
    values.insuranceAndRoadTaxCost ?? 0,
    0,
  );
  const otrPrice = values.vehiclePrice + insuranceAndRoadTaxCost;
  const financedPrincipal = Math.max(otrPrice - values.downPayment, 0);

  return {
    insuranceAndRoadTaxCost,
    otrPrice,
    financedPrincipal,
  };
}

export function projectCarLoan(
  values: CarLoanFormValues,
): CarLoanProjectionResult {
  const { financedPrincipal, insuranceAndRoadTaxCost, otrPrice } =
    getFinancingBreakdown(values);

  if (values.rateMode === "variable-rate") {
    const amortization = buildAmortizationSchedule({
      principal: financedPrincipal,
      annualInterestRate: values.variableAnnualInterestRate,
      tenureYears: values.tenureYears,
    });

    const loanSummary: CarLoanSummary = {
      financedPrincipal,
      totalInterest: amortization.totalInterest,
      totalRepayableAmount: amortization.totalRepayableAmount,
      monthlyInstalment: amortization.monthlyInstalment,
      totalMonths: amortization.totalMonths,
    };

    if (!values.earlySettlementEnabled) {
      return {
        otrPrice,
        insuranceAndRoadTaxCost,
        loanSummary,
        settlement: null,
      };
    }

    const settlementRow =
      amortization.schedule[values.earlySettlementMonth - 1];
    const projectedSettlementAmount = settlementRow
      ? settlementRow.remainingBalance
      : 0;

    return {
      otrPrice,
      insuranceAndRoadTaxCost,
      loanSummary,
      settlement: {
        rateMode: "variable-rate",
        summary: {
          settlementMonth: values.earlySettlementMonth,
          totalPaidToDate:
            loanSummary.monthlyInstalment * values.earlySettlementMonth,
          projectedSettlementAmount,
        },
      },
    };
  }

  const loanSummary = calculateFlatRateLoan({
    financedPrincipal,
    flatAnnualInterestRate: values.fixedAnnualInterestRate,
    tenureYears: values.tenureYears,
  });

  if (!values.earlySettlementEnabled) {
    return {
      otrPrice,
      insuranceAndRoadTaxCost,
      loanSummary,
      settlement: null,
    };
  }

  const settlementSummary = calculateRuleOf78Settlement({
    financedPrincipal: loanSummary.financedPrincipal,
    monthlyInstalment: loanSummary.monthlyInstalment,
    settlementMonth: values.earlySettlementMonth,
    totalInterest: loanSummary.totalInterest,
    totalMonths: loanSummary.totalMonths,
    totalRepayableAmount: loanSummary.totalRepayableAmount,
  });

  return {
    otrPrice,
    insuranceAndRoadTaxCost,
    loanSummary,
    settlement: {
      rateMode: "fixed-rate",
      summary: settlementSummary,
    },
  };
}
