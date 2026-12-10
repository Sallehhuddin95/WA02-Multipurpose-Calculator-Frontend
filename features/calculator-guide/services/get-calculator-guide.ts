import type {
  CalculatorGuideContent,
  CalculatorGuideLabels,
} from "@/components/calculator/CalculatorGuide";
import {
  calculatorGuideCategories,
  calculatorGuideDefinitions,
} from "@/features/calculator-guide/data/calculator-guides";
import {
  CALCULATOR_GUIDE_IDS,
  type CalculatorGuideCategoryGroup,
  type CalculatorGuideEntry,
  type CalculatorGuideId,
} from "@/features/calculator-guide/types/calculator-guide";
import type { Translator } from "@/lib/i18n/messages";

export function getCalculatorGuideLabels(t: Translator): CalculatorGuideLabels {
  return {
    questionLabel: t("guide.questionLabel"),
    exampleLabel: t("guide.exampleLabel"),
    tipLabel: t("guide.tipLabel"),
    bestWhenLabel: t("guide.bestWhenLabel"),
    openFullGuideLabel: t("guide.openFullGuide"),
  };
}

export function getCalculatorGuide(
  id: CalculatorGuideId,
  t: Translator,
): CalculatorGuideContent {
  const definition = calculatorGuideDefinitions[id];

  return {
    id: definition.id,
    question: t(definition.questionKey),
    summary: t(definition.summaryKey),
    items: definition.items.map((item) => ({
      title: t(item.titleKey),
      body: t(item.bodyKey),
      bestWhen: item.bestWhenKey ? t(item.bestWhenKey) : undefined,
    })),
    example: t(definition.exampleKey),
    tip: t(definition.tipKey),
  };
}

export function getAllCalculatorGuides(
  t: Translator,
): readonly CalculatorGuideEntry[] {
  return CALCULATOR_GUIDE_IDS.map((id) => {
    const definition = calculatorGuideDefinitions[id];

    return {
      id: definition.id,
      href: definition.href,
      category: definition.category,
      title: t(definition.titleKey),
      content: getCalculatorGuide(id, t),
    };
  });
}

export function getCalculatorGuideGroups(
  t: Translator,
): readonly CalculatorGuideCategoryGroup[] {
  const entries = getAllCalculatorGuides(t);

  return calculatorGuideCategories.map((category) => ({
    id: category.id,
    title: t(category.titleKey),
    description: t(category.descKey),
    calculators: entries.filter((entry) => entry.category === category.id),
  }));
}
