"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";

import { useTranslations } from "@/lib/i18n/use-i18n";

import { MobileMenu } from "./MobileMenu";
import { NavDropdown } from "./NavDropdown";
import { navigationItems } from "./navigation-items";

export function PrimaryNav() {
  const pathname = usePathname();
  const t = useTranslations();
  const [openGroupIndex, setOpenGroupIndex] = useState<number | null>(null);

  useEffect(() => {
    setOpenGroupIndex(null);
  }, [pathname]);

  return (
    <>
      <nav
        aria-label={t("nav.ariaPrimary")}
        className="hidden flex-wrap items-center gap-x-2 gap-y-1 md:flex"
      >
        {navigationItems.map((item, index) => {
          if (item.kind === "link") {
            const isActive = pathname === item.href;

            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={isActive ? "page" : undefined}
                className={`inline-flex items-center rounded-full border px-3 py-1.5 text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background ${
                  isActive
                    ? "border-primary bg-surface-tint font-semibold text-accent-foreground"
                    : "border-transparent font-medium text-muted-foreground hover:bg-card hover:text-foreground"
                }`}
              >
                {t(item.labelKey)}
              </Link>
            );
          }

          return (
            <NavDropdown
              key={item.labelKey}
              labelKey={item.labelKey}
              items={item.items}
              pathname={pathname}
              isOpen={openGroupIndex === index}
              onToggle={() =>
                setOpenGroupIndex((current) =>
                  current === index ? null : index,
                )
              }
              onClose={() => setOpenGroupIndex(null)}
            />
          );
        })}
      </nav>

      <MobileMenu />
    </>
  );
}
