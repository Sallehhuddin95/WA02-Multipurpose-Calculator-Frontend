"use client";

import React from "react";
import { AlertCircle } from "lucide-react";

import { useTranslations } from "@/lib/i18n/use-i18n";

export function ResultsInvalidState() {
  const t = useTranslations();

  return (
    <section
      role="status"
      aria-live="polite"
      className="min-w-0 rounded-3xl border border-destructive/25 bg-destructive-soft/75 p-6 shadow-card"
    >
      <div className="flex items-start gap-3">
        <div className="flex size-10 shrink-0 items-center justify-center rounded-2xl border border-destructive/20 bg-card text-destructive-soft-foreground">
          <AlertCircle className="size-5" aria-hidden="true" />
        </div>
        <div className="min-w-0">
          <p className="text-sm font-semibold text-destructive-soft-foreground">
            {t("common.resultsInvalid.heading")}
          </p>
          <p className="mt-1 text-sm leading-6 text-muted-foreground">
            {t("common.resultsInvalid.body")}
          </p>
        </div>
      </div>
    </section>
  );
}
