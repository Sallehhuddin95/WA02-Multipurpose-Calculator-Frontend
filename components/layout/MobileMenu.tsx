"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X } from "lucide-react";

import { useTranslations } from "@/lib/i18n/use-i18n";

import { HeaderControls } from "./HeaderControls";
import { navigationItems } from "./navigation-items";

export function MobileMenu() {
  const pathname = usePathname();
  const t = useTranslations();
  const [isOpen, setIsOpen] = useState(false);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setIsOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!isOpen) return;

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setIsOpen(false);
        toggleRef.current?.focus();
      }
    }

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;

    function handlePointerDown(event: PointerEvent) {
      const target = event.target as Node;
      const clickedToggle = toggleRef.current?.contains(target);
      const clickedPanel = panelRef.current?.contains(target);

      if (!clickedToggle && !clickedPanel) {
        setIsOpen(false);
      }
    }

    document.addEventListener("pointerdown", handlePointerDown);
    return () => document.removeEventListener("pointerdown", handlePointerDown);
  }, [isOpen]);

  return (
    <div className="relative md:hidden">
      <button
        ref={toggleRef}
        type="button"
        aria-expanded={isOpen}
        aria-controls="mobile-menu"
        aria-label={isOpen ? t("nav.close") : t("nav.open")}
        onClick={() => setIsOpen((current) => !current)}
        className="inline-flex size-10 items-center justify-center rounded-full border border-border bg-card text-foreground shadow-sm transition-colors hover:bg-surface-subtle focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
      >
        {isOpen ? (
          <X className="size-5" aria-hidden="true" />
        ) : (
          <Menu className="size-5" aria-hidden="true" />
        )}
      </button>

      <div
        id="mobile-menu"
        ref={panelRef}
        hidden={!isOpen}
        className="absolute right-0 top-full z-50 mt-2.5 w-[min(calc(100vw-2rem),21rem)] max-h-[calc(100vh-6rem)] overflow-y-auto rounded-3xl border border-border bg-popover p-3 shadow-elevated"
      >
        <nav aria-label={t("nav.ariaMobile")} className="flex flex-col gap-0.5">
          {navigationItems.map((item) => {
            if (item.kind === "link") {
              const isActive = pathname === item.href;

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={isActive ? "page" : undefined}
                  onClick={() => setIsOpen(false)}
                  className={`flex min-h-11 items-center rounded-2xl px-3.5 py-2.5 text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background ${
                    isActive
                      ? "bg-surface-tint font-semibold text-accent-foreground"
                      : "font-medium text-foreground hover:bg-surface-subtle"
                  }`}
                >
                  {t(item.labelKey)}
                </Link>
              );
            }

            return (
              <div
                key={item.labelKey}
                className="mt-2 border-t border-border/70 pt-2"
              >
                <p className="px-3.5 pb-1 pt-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
                  {t(item.labelKey)}
                </p>
                <div className="flex flex-col gap-0.5">
                  {item.items.map((child) => {
                    const isActive = pathname === child.href;

                    return (
                      <Link
                        key={child.href}
                        href={child.href}
                        aria-current={isActive ? "page" : undefined}
                        onClick={() => setIsOpen(false)}
                        className={`flex min-h-11 items-center rounded-2xl px-3.5 py-2.5 text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background ${
                          isActive
                            ? "bg-surface-tint font-semibold text-accent-foreground"
                            : "font-medium text-foreground hover:bg-surface-subtle"
                        }`}
                      >
                        {t(child.labelKey)}
                      </Link>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </nav>

        <div className="mt-3 flex items-center justify-between border-t border-border/70 px-2 pt-3">
          <HeaderControls className="w-full justify-between" />
        </div>
      </div>
    </div>
  );
}
