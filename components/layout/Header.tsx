import Link from "next/link";
import { Calculator } from "lucide-react";

import { getServerTranslations } from "@/lib/i18n/get-server-translations";
import { HeaderControls } from "./HeaderControls";
import { PrimaryNav } from "./PrimaryNav";

export async function Header() {
  const { t } = await getServerTranslations();

  return (
    <header className="sticky top-0 z-50 border-b border-border/80 bg-background/80 backdrop-blur-xl">
      <div className="mx-auto flex w-[min(1180px,calc(100%_-_2rem))] items-center justify-between gap-3 py-3.5 md:gap-6 md:py-4">
        <Link
          href="/"
          className="group inline-flex shrink-0 items-center gap-2.5 rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
        >
          <span
            aria-hidden="true"
            className="flex size-8 items-center justify-center rounded-xl border border-primary/15 bg-surface-tint text-primary transition-colors group-hover:bg-accent"
          >
            <Calculator className="size-4" />
          </span>
          <span className="display-heading whitespace-nowrap text-base font-semibold tracking-tight text-foreground sm:text-lg">
            {t("nav.siteName")}
          </span>
        </Link>

        <div className="flex min-w-0 items-center justify-end gap-3 md:gap-4">
          <PrimaryNav />
          <HeaderControls className="hidden md:flex" />
        </div>
      </div>
    </header>
  );
}
