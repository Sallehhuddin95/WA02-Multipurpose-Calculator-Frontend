import { CalculatorPageShell } from "@/components/calculator/CalculatorPageShell";
import {
  getCalculatorGuide,
  getCalculatorGuideLabels,
} from "@/features/calculator-guide";
import { CarLoanCalculator } from "@/features/car-loan";
import { getServerTranslations } from "@/lib/i18n/get-server-translations";

export default async function CarLoanPage() {
  const { t } = await getServerTranslations();

  return (
    <CalculatorPageShell
      category="financing"
      categoryLabel={t("home.category.financing")}
      kicker={t("route.carLoan.kicker")}
      heading={t("route.carLoan.heading")}
      intro={t("route.carLoan.intro")}
      assumptions={t("route.carLoan.assumptions")}
      backLabel={t("common.backToOverview")}
      assumptionsLabel={t("common.assumptionsLabel")}
      howItWorksLabel={t("common.howItWorksLabel")}
      guide={getCalculatorGuide("car-loan", t)}
      guideLabels={getCalculatorGuideLabels(t)}
      fullGuideHref="/guide#car-loan"
    >
      <CarLoanCalculator />
    </CalculatorPageShell>
  );
}
