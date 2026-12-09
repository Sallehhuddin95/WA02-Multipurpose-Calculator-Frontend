import { CalculatorPageShell } from "@/components/calculator/CalculatorPageShell";
import { PropertyInvestmentCalculator } from "@/features/property-investment";
import { getServerTranslations } from "@/lib/i18n/get-server-translations";

export default async function PropertyInvestmentPage() {
  const { t } = await getServerTranslations();

  return (
    <CalculatorPageShell
      category="property"
      categoryLabel={t("home.category.property")}
      kicker={t("route.propertyInvestment.kicker")}
      heading={t("route.propertyInvestment.heading")}
      intro={t("route.propertyInvestment.intro")}
      assumptions={t("route.propertyInvestment.assumptions")}
      backLabel={t("common.backToOverview")}
      assumptionsLabel={t("common.assumptionsLabel")}
    >
      <PropertyInvestmentCalculator />
    </CalculatorPageShell>
  );
}
