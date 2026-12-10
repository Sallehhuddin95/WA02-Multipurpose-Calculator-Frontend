import type { CalculatorCategory } from "@/components/calculator/CalculatorPageShell";
import type { CalculatorGuideId } from "@/features/calculator-guide/types/calculator-guide";
import type { MessageKey } from "@/lib/i18n/messages";

export interface CalculatorGuideItemKeys {
  readonly titleKey: MessageKey;
  readonly bodyKey: MessageKey;
  readonly bestWhenKey?: MessageKey;
}

export interface CalculatorGuideDefinition {
  readonly id: CalculatorGuideId;
  readonly href: string;
  readonly category: CalculatorCategory;
  readonly titleKey: MessageKey;
  readonly questionKey: MessageKey;
  readonly summaryKey: MessageKey;
  readonly items: readonly CalculatorGuideItemKeys[];
  readonly exampleKey: MessageKey;
  readonly tipKey: MessageKey;
}

export interface CalculatorGuideCategoryDefinition {
  readonly id: CalculatorCategory;
  readonly titleKey: MessageKey;
  readonly descKey: MessageKey;
}

export const calculatorGuideCategories: readonly CalculatorGuideCategoryDefinition[] =
  [
    {
      id: "property",
      titleKey: "home.category.property",
      descKey: "home.category.propertyDesc",
    },
    {
      id: "financing",
      titleKey: "home.category.financing",
      descKey: "home.category.financingDesc",
    },
    {
      id: "investing",
      titleKey: "home.category.investing",
      descKey: "home.category.investingDesc",
    },
    {
      id: "income",
      titleKey: "home.category.income",
      descKey: "home.category.incomeDesc",
    },
  ];

export const calculatorGuideDefinitions: Record<
  CalculatorGuideId,
  CalculatorGuideDefinition
> = {
  "rent-vs-buy": {
    id: "rent-vs-buy",
    href: "/rent-vs-buy",
    category: "property",
    titleKey: "home.rentVsBuy.name",
    questionKey: "guide.rentVsBuy.question",
    summaryKey: "guide.rentVsBuy.summary",
    items: [
      {
        titleKey: "guide.rentVsBuy.item1.title",
        bodyKey: "guide.rentVsBuy.item1.body",
        bestWhenKey: "guide.rentVsBuy.item1.bestWhen",
      },
      {
        titleKey: "guide.rentVsBuy.item2.title",
        bodyKey: "guide.rentVsBuy.item2.body",
        bestWhenKey: "guide.rentVsBuy.item2.bestWhen",
      },
    ],
    exampleKey: "guide.rentVsBuy.example",
    tipKey: "guide.rentVsBuy.tip",
  },
  "property-investment": {
    id: "property-investment",
    href: "/property-investment",
    category: "property",
    titleKey: "home.propertyInvestment.name",
    questionKey: "guide.propertyInvestment.question",
    summaryKey: "guide.propertyInvestment.summary",
    items: [
      {
        titleKey: "guide.propertyInvestment.item1.title",
        bodyKey: "guide.propertyInvestment.item1.body",
        bestWhenKey: "guide.propertyInvestment.item1.bestWhen",
      },
      {
        titleKey: "guide.propertyInvestment.item2.title",
        bodyKey: "guide.propertyInvestment.item2.body",
        bestWhenKey: "guide.propertyInvestment.item2.bestWhen",
      },
      {
        titleKey: "guide.propertyInvestment.item3.title",
        bodyKey: "guide.propertyInvestment.item3.body",
        bestWhenKey: "guide.propertyInvestment.item3.bestWhen",
      },
    ],
    exampleKey: "guide.propertyInvestment.example",
    tipKey: "guide.propertyInvestment.tip",
  },
  "car-loan": {
    id: "car-loan",
    href: "/car-loan",
    category: "financing",
    titleKey: "home.carLoan.name",
    questionKey: "guide.carLoan.question",
    summaryKey: "guide.carLoan.summary",
    items: [
      {
        titleKey: "guide.carLoan.item1.title",
        bodyKey: "guide.carLoan.item1.body",
        bestWhenKey: "guide.carLoan.item1.bestWhen",
      },
      {
        titleKey: "guide.carLoan.item2.title",
        bodyKey: "guide.carLoan.item2.body",
        bestWhenKey: "guide.carLoan.item2.bestWhen",
      },
    ],
    exampleKey: "guide.carLoan.example",
    tipKey: "guide.carLoan.tip",
  },
  "asb-financing": {
    id: "asb-financing",
    href: "/asb-financing",
    category: "financing",
    titleKey: "home.asbFinancing.name",
    questionKey: "guide.asbFinancing.question",
    summaryKey: "guide.asbFinancing.summary",
    items: [
      {
        titleKey: "guide.asbFinancing.item1.title",
        bodyKey: "guide.asbFinancing.item1.body",
        bestWhenKey: "guide.asbFinancing.item1.bestWhen",
      },
      {
        titleKey: "guide.asbFinancing.item2.title",
        bodyKey: "guide.asbFinancing.item2.body",
        bestWhenKey: "guide.asbFinancing.item2.bestWhen",
      },
      {
        titleKey: "guide.asbFinancing.item3.title",
        bodyKey: "guide.asbFinancing.item3.body",
        bestWhenKey: "guide.asbFinancing.item3.bestWhen",
      },
    ],
    exampleKey: "guide.asbFinancing.example",
    tipKey: "guide.asbFinancing.tip",
  },
  "compound-interest": {
    id: "compound-interest",
    href: "/compound-interest",
    category: "investing",
    titleKey: "home.compoundInterest.name",
    questionKey: "guide.compoundInterest.question",
    summaryKey: "guide.compoundInterest.summary",
    items: [
      {
        titleKey: "guide.compoundInterest.item1.title",
        bodyKey: "guide.compoundInterest.item1.body",
      },
      {
        titleKey: "guide.compoundInterest.item2.title",
        bodyKey: "guide.compoundInterest.item2.body",
      },
    ],
    exampleKey: "guide.compoundInterest.example",
    tipKey: "guide.compoundInterest.tip",
  },
  "retirement-fund": {
    id: "retirement-fund",
    href: "/retirement-fund",
    category: "investing",
    titleKey: "home.retirementFund.name",
    questionKey: "guide.retirementFund.question",
    summaryKey: "guide.retirementFund.summary",
    items: [
      {
        titleKey: "guide.retirementFund.item1.title",
        bodyKey: "guide.retirementFund.item1.body",
      },
      {
        titleKey: "guide.retirementFund.item2.title",
        bodyKey: "guide.retirementFund.item2.body",
        bestWhenKey: "guide.retirementFund.item2.bestWhen",
      },
      {
        titleKey: "guide.retirementFund.item3.title",
        bodyKey: "guide.retirementFund.item3.body",
        bestWhenKey: "guide.retirementFund.item3.bestWhen",
      },
    ],
    exampleKey: "guide.retirementFund.example",
    tipKey: "guide.retirementFund.tip",
  },
  "salary-calculator": {
    id: "salary-calculator",
    href: "/salary-calculator",
    category: "income",
    titleKey: "home.salaryCalculator.name",
    questionKey: "guide.salaryCalculator.question",
    summaryKey: "guide.salaryCalculator.summary",
    items: [
      {
        titleKey: "guide.salaryCalculator.item1.title",
        bodyKey: "guide.salaryCalculator.item1.body",
      },
      {
        titleKey: "guide.salaryCalculator.item2.title",
        bodyKey: "guide.salaryCalculator.item2.body",
      },
      {
        titleKey: "guide.salaryCalculator.item3.title",
        bodyKey: "guide.salaryCalculator.item3.body",
      },
    ],
    exampleKey: "guide.salaryCalculator.example",
    tipKey: "guide.salaryCalculator.tip",
  },
};
