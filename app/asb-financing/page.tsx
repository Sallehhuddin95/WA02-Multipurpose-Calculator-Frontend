import { CalculatorPageShell } from "@/components/calculator/CalculatorPageShell";
import { AsbFinancingCalculator } from "@/features/asb-financing";
import {
  getCalculatorGuide,
  getCalculatorGuideLabels,
} from "@/features/calculator-guide";
import { getServerTranslations } from "@/lib/i18n/get-server-translations";

export default async function AsbFinancingPage() {
  const { t } = await getServerTranslations();

  return (
    <CalculatorPageShell
      category="financing"
      categoryLabel={t("home.category.financing")}
      kicker={t("route.asbFinancing.kicker")}
      heading={t("route.asbFinancing.heading")}
      intro={t("route.asbFinancing.intro")}
      assumptions={t("route.asbFinancing.assumptions")}
      backLabel={t("common.backToOverview")}
      assumptionsLabel={t("common.assumptionsLabel")}
      howItWorksLabel={t("common.howItWorksLabel")}
      guide={getCalculatorGuide("asb-financing", t)}
      guideLabels={getCalculatorGuideLabels(t)}
      fullGuideHref="/guide#asb-financing"
    >
      <AsbFinancingCalculator />
    </CalculatorPageShell>
  );
}
