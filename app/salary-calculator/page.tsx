import { CalculatorPageShell } from "@/components/calculator/CalculatorPageShell";
import {
  getCalculatorGuide,
  getCalculatorGuideLabels,
} from "@/features/calculator-guide";
import { SalaryCalculator } from "@/features/salary-calculator";
import { getServerTranslations } from "@/lib/i18n/get-server-translations";

export default async function SalaryCalculatorPage() {
  const { t } = await getServerTranslations();

  return (
    <CalculatorPageShell
      category="income"
      categoryLabel={t("home.category.income")}
      kicker={t("route.salaryCalculator.kicker")}
      heading={t("route.salaryCalculator.heading")}
      intro={t("route.salaryCalculator.intro")}
      assumptions={t("route.salaryCalculator.assumptions")}
      backLabel={t("common.backToOverview")}
      assumptionsLabel={t("common.assumptionsLabel")}
      howItWorksLabel={t("common.howItWorksLabel")}
      guide={getCalculatorGuide("salary-calculator", t)}
      guideLabels={getCalculatorGuideLabels(t)}
      fullGuideHref="/guide#salary-calculator"
    >
      <SalaryCalculator />
    </CalculatorPageShell>
  );
}
