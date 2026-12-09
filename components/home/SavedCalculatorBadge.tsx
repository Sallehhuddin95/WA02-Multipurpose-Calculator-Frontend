"use client";

import React, { useEffect, useState } from "react";

import { useTranslations } from "@/lib/i18n/use-i18n";

interface SavedCalculatorBadgeProps {
  readonly storageKeys: readonly string[];
}

export function SavedCalculatorBadge({
  storageKeys,
}: Readonly<SavedCalculatorBadgeProps>) {
  const t = useTranslations();
  const [hasSaved, setHasSaved] = useState(false);

  useEffect(() => {
    try {
      const found = storageKeys.some(
        (key) => window.localStorage.getItem(key) !== null,
      );
      setHasSaved(found);
    } catch {
      setHasSaved(false);
    }
  }, [storageKeys]);

  if (!hasSaved) {
    return null;
  }

  return (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-success-soft px-2.5 py-0.5 text-[11px] font-semibold text-success-foreground">
      <span aria-hidden="true" className="size-1.5 rounded-full bg-success" />
      {t("home.card.resume")}
    </span>
  );
}
