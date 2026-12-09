import { CalculatorPageShell } from "@/components/calculator/CalculatorPageShell";
import { RetirementFundCalculator } from "@/features/retirement-fund";
import { getServerTranslations } from "@/lib/i18n/get-server-translations";

export default async function RetirementFundPage() {
  const { t } = await getServerTranslations();

  return (
    <CalculatorPageShell
      category="investing"
      categoryLabel={t("home.category.investing")}
      kicker={t("route.retirementFund.kicker")}
      heading={t("route.retirementFund.heading")}
      intro={t("route.retirementFund.intro")}
      assumptions={t("route.retirementFund.assumptions")}
      backLabel={t("common.backToOverview")}
      assumptionsLabel={t("common.assumptionsLabel")}
    >
      <RetirementFundCalculator />
    </CalculatorPageShell>
  );
}
