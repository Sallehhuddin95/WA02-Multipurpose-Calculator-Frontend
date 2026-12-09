"use client";

import React from "react";
import { Globe } from "lucide-react";

import type { Locale } from "@/lib/i18n/config";
import type { MessageKey } from "@/lib/i18n/messages";
import { useLocale, useTranslations } from "@/lib/i18n/use-i18n";
import { cn } from "@/lib/utils";

interface LocaleOption {
  readonly code: Locale;
  readonly shortLabel: string;
  readonly nativeName: string;
  readonly ariaLabelKey: MessageKey;
}

const LOCALE_OPTIONS: readonly LocaleOption[] = [
  {
    code: "en",
    shortLabel: "EN",
    nativeName: "English",
    ariaLabelKey: "lang.switchToEnglish",
  },
  {
    code: "ms",
    shortLabel: "MS",
    nativeName: "Bahasa Melayu",
    ariaLabelKey: "lang.switchToMalay",
  },
];

export function LanguageSwitch() {
  const { locale, setLocale } = useLocale();
  const t = useTranslations();

  return (
    <div
      role="group"
      aria-label={t("lang.groupLabel")}
      className="group inline-flex h-9 items-center gap-1.5 rounded-full border border-border/90 bg-surface-subtle/90 pl-2.5 pr-1 shadow-sm transition-colors hover:border-primary/40 dark:bg-card"
    >
      <Globe
        aria-hidden="true"
        className="size-3.5 shrink-0 text-muted-foreground transition-colors group-hover:text-foreground"
      />

      <div className="relative grid h-7 grid-cols-2 items-center">
        <span
          aria-hidden="true"
          className={cn(
            "pointer-events-none absolute inset-y-0 left-0 w-1/2 rounded-full bg-card shadow-[0_1px_2px_rgba(15,23,42,0.08)] ring-1 ring-border/80 dark:bg-accent dark:shadow-[0_1px_3px_rgba(2,6,23,0.45)] dark:ring-primary/35",
            "motion-safe:transition-transform motion-safe:duration-200 motion-safe:ease-out",
            locale === "ms" ? "translate-x-full" : "translate-x-0",
          )}
        />

        {LOCALE_OPTIONS.map((option) => {
          const isActive = locale === option.code;

          return (
            <button
              key={option.code}
              type="button"
              title={option.nativeName}
              aria-pressed={isActive}
              aria-label={t(option.ariaLabelKey)}
              onClick={() => setLocale(option.code)}
              className={cn(
                "relative z-10 inline-flex h-full min-w-[2.25rem] cursor-pointer items-center justify-center rounded-full px-2.5 text-xs font-semibold tracking-wide transition-colors",
                "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1 focus-visible:ring-offset-background",
                isActive
                  ? "text-primary dark:text-accent-foreground"
                  : "text-muted-foreground hover:text-foreground",
              )}
            >
              {option.shortLabel}
            </button>
          );
        })}
      </div>
    </div>
  );
}
