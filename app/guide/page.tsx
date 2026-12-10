import { CalculatorGuideHub } from "@/features/calculator-guide";
import { getServerTranslations } from "@/lib/i18n/get-server-translations";

export default async function GuidePage() {
  const { t } = await getServerTranslations();

  return <CalculatorGuideHub t={t} />;
}
