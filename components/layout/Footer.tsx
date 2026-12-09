import { getServerTranslations } from "@/lib/i18n/get-server-translations";

import { CurrentYear } from "./CurrentYear";

export async function Footer() {
  const { t } = await getServerTranslations();

  return (
    <footer className="border-t border-border/80 bg-card/50 py-8 md:py-10">
      <div className="mx-auto flex w-[min(1180px,calc(100%_-_2rem))] flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-muted-foreground">
          &copy; <CurrentYear /> {t("footer.copyright")}
        </p>
      </div>
    </footer>
  );
}
