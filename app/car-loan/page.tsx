import { CalculatorPageShell } from "@/components/calculator/CalculatorPageShell";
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
    >
      <CarLoanCalculator />
    </CalculatorPageShell>
  );
}
