"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useLocale, useTranslations } from "next-intl";
import type { MouseEvent } from "react";

/**
 * "← Zurück" above the product: goes back to where the visitor came from on our
 * site (home page, shop, …). Visitors arriving directly (e.g. from Google or
 * Instagram) are taken to the home page instead of leaving the site.
 */
export default function BackButton() {
  const router = useRouter();
  const locale = useLocale();
  const t = useTranslations("common");
  const home = `/${locale}`;

  const onClick = (e: MouseEvent<HTMLAnchorElement>) => {
    let cameFromOurSite = false;
    try {
      cameFromOurSite = document.referrer !== "" && new URL(document.referrer).origin === window.location.origin;
    } catch {
      cameFromOurSite = false;
    }
    if (cameFromOurSite && window.history.length > 1) {
      e.preventDefault();
      router.back();
    }
  };

  return (
    <Link
      href={home}
      onClick={onClick}
      className="inline-flex items-center font-body transition-opacity duration-300 hover:opacity-70"
      style={{ gap: "8px", fontSize: "15px", color: "#D7D5AC", marginBottom: "24px" }}
    >
      <span aria-hidden="true">←</span>
      {t("back")}
    </Link>
  );
}
