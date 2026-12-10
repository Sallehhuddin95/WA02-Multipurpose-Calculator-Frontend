import type { CalculatorGuideContent } from "@/components/calculator/CalculatorGuide";
import type { CalculatorCategory } from "@/components/calculator/CalculatorPageShell";

export const CALCULATOR_GUIDE_IDS = [
  "rent-vs-buy",
  "property-investment",
  "car-loan",
  "asb-financing",
  "compound-interest",
  "retirement-fund",
  "salary-calculator",
] as const;

export type CalculatorGuideId = (typeof CALCULATOR_GUIDE_IDS)[number];

export interface CalculatorGuideEntry {
  readonly id: CalculatorGuideId;
  readonly href: string;
  readonly category: CalculatorCategory;
  readonly title: string;
  readonly content: CalculatorGuideContent;
}

export interface CalculatorGuideCategoryGroup {
  readonly id: CalculatorCategory;
  readonly title: string;
  readonly description: string;
  readonly calculators: readonly CalculatorGuideEntry[];
}
