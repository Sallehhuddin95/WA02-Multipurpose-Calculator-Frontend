import { CalculatorPageShell } from "@/components/calculator/CalculatorPageShell";
import {
  getCalculatorGuide,
  getCalculatorGuideLabels,
} from "@/features/calculator-guide";
import { CompoundInterestCalculator } from "@/features/compound-interest";
import { getServerTranslations } from "@/lib/i18n/get-server-translations";

export default async function CompoundInterestPage() {
  const { t } = await getServerTranslations();

  return (
    <CalculatorPageShell
      category="investing"
      categoryLabel={t("home.category.investing")}
      kicker={t("route.compoundInterest.kicker")}
      heading={t("route.compoundInterest.heading")}
      intro={t("route.compoundInterest.intro")}
      assumptions={t("route.compoundInterest.assumptions")}
      backLabel={t("common.backToOverview")}
      assumptionsLabel={t("common.assumptionsLabel")}
      howItWorksLabel={t("common.howItWorksLabel")}
      guide={getCalculatorGuide("compound-interest", t)}
      guideLabels={getCalculatorGuideLabels(t)}
      fullGuideHref="/guide#compound-interest"
    >
      <CompoundInterestCalculator />
    </CalculatorPageShell>
  );
}
