import { roundToCents } from "@/utils/round-to-cents";

// Stamp Act 1949, First Schedule Item 32(a) - Malaysian citizen & PR
// progressive Memorandum of Transfer (MOT) residential stamp duty tiers.
export function calculateMalaysiaMotStampDuty(propertyPrice: number): number {
  if (!Number.isFinite(propertyPrice) || propertyPrice <= 0) {
    return 0;
  }

  let duty = Math.min(propertyPrice, 100000) * 0.01;

  if (propertyPrice > 100000) {
    duty += Math.min(propertyPrice - 100000, 400000) * 0.02;
  }

  if (propertyPrice > 500000) {
    duty += Math.min(propertyPrice - 500000, 500000) * 0.03;
  }

  if (propertyPrice > 1000000) {
    duty += (propertyPrice - 1000000) * 0.04;
  }

  return roundToCents(duty);
}
