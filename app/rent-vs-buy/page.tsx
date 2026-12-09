import { CalculatorPageShell } from "@/components/calculator/CalculatorPageShell";
import { RentVsBuyCalculator } from "@/features/rent-vs-buy";
import { getServerTranslations } from "@/lib/i18n/get-server-translations";

export default async function RentVsBuyPage() {
  const { t } = await getServerTranslations();

  return (
    <CalculatorPageShell
      category="property"
      categoryLabel={t("home.category.property")}
      kicker={t("route.rentVsBuy.kicker")}
      heading={t("route.rentVsBuy.heading")}
      intro={t("route.rentVsBuy.intro")}
      assumptions={t("route.rentVsBuy.assumptions")}
      backLabel={t("common.backToOverview")}
      assumptionsLabel={t("common.assumptionsLabel")}
    >
      <RentVsBuyCalculator />
    </CalculatorPageShell>
  );
}
