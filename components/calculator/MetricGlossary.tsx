"use client";

import React from "react";
import { HelpCircle } from "lucide-react";

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import type { MessageKey } from "@/lib/i18n/messages";
import { useTranslations } from "@/lib/i18n/use-i18n";

export interface GlossaryEntry {
  readonly termKey: MessageKey;
  readonly definitionKey: MessageKey;
}

interface MetricGlossaryProps {
  readonly entries: readonly GlossaryEntry[];
}

export function MetricGlossary({ entries }: Readonly<MetricGlossaryProps>) {
  const t = useTranslations();

  return (
    <section className="min-w-0 rounded-3xl border border-border bg-card px-5 py-1 shadow-card sm:px-6">
      <Accordion type="single" collapsible>
        <AccordionItem value="glossary" className="border-b-0">
          <AccordionTrigger className="py-4 text-sm font-semibold text-foreground hover:no-underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background rounded-xl">
            <span className="inline-flex items-center gap-2">
              <HelpCircle
                className="size-4 shrink-0 text-primary"
                aria-hidden="true"
              />
              <span>{t("common.whatDoTheseNumbersMean")}</span>
            </span>
          </AccordionTrigger>
          <AccordionContent className="pb-5 pt-1">
            <dl className="grid gap-4 border-t border-border/70 pt-4 sm:grid-cols-2">
              {entries.map(({ termKey, definitionKey }) => (
                <div
                  key={termKey}
                  className="rounded-2xl bg-surface-subtle/60 p-3.5"
                >
                  <dt className="text-sm font-semibold text-foreground">
                    {t(termKey)}
                  </dt>
                  <dd className="mt-1 text-xs leading-5 text-muted-foreground">
                    {t(definitionKey)}
                  </dd>
                </div>
              ))}
            </dl>
          </AccordionContent>
        </AccordionItem>
      </Accordion>
    </section>
  );
}
