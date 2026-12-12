'use client';

import Link from 'next/link';
import Image from 'next/image';
import { useState } from 'react';
import { useTranslations, useLocale } from "next-intl";
import { useRouter, usePathname } from "next/navigation";
import { withBasePath } from "@/lib/utils";
import CartButton from "./CartButton";

export default function Header() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const t = useTranslations("navigation");
  const locale = useLocale();
  const router = useRouter();
  const pathname = usePathname();

  // Menu order. The logo leads to the home page.
  const menuLinks = [
    { href: `/${locale}/shop`, label: t("shop") },
    {
      href: `/${locale}/${locale === "de" ? "firmengeschenke" : "corporate-gifts"}`,
      label: t("corporateGifts"),
    },
    { href: `/${locale}/about`, label: t("about") },
  ];

  const switchLocale = (newLocale: string) => {
    const pathWithoutLocale = pathname.replace(`/${locale}`, "") || "/";
    router.push(`/${newLocale}${pathWithoutLocale}`);
  };

  return (
    <header
      className="sticky top-0"
      style={{
        backgroundColor: "#403F2B",
        boxShadow: "0 2px 4px rgba(0, 0, 0, 0.2)",
        zIndex: 9999,
        isolation: "isolate",
      }}
    >
      <nav className="max-w-[1400px] mx-auto px-6 lg:px-8">
        {/* Desktop Nav - using inline media query style due to Tailwind v4 !important issue */}
        <style>{`
          @media (max-width: 1149px) { .desktop-nav { display: none !important; } }
          @media (min-width: 1150px) { .mobile-nav { display: none !important; } }
        `}</style>
        <div
          className="desktop-nav flex justify-between items-center"
          style={{ height: "100px" }}
        >
          {/* Left Nav */}
          <div className="flex" style={{ gap: "24px", flex: "1" }}>
            {menuLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="font-menu transition-opacity duration-300 hover:opacity-70"
                style={{
                  fontSize: "16px",
                  lineHeight: "1.4em",
                  color: "#FFFFFF",
                  fontWeight: "400",
                  whiteSpace: "nowrap",
                }}
              >
                {link.label}
              </Link>
            ))}
          </div>

          {/* Logo (Center) */}
          <Link
            href={`/${locale}`}
            className="transition-opacity duration-300 hover:opacity-80"
            style={{ flex: "0 0 auto", margin: "0 32px" }}
          >
            <Image
              src={withBasePath("/adama-svg-logo.svg")}
              alt="Adama - Handmade Vegan Coffee Soap from Munich"
              width={200}
              height={95}
              className="h-[95px] w-auto"
              priority
            />
          </Link>

          {/* Right Nav - Instagram + Cart + Language Switcher */}
          <div
            className="flex items-center justify-end"
            style={{ gap: "24px", flex: "1" }}
          >
            <a
              href="https://instagram.com/adamasoaps"
              target="_blank"
              rel="noopener noreferrer"
              aria-label={t("instagram")}
              className="transition-opacity duration-300 hover:opacity-70"
              style={{ color: "#FFFFFF" }}
            >
              <svg aria-hidden="true" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                <rect x="3" y="3" width="18" height="18" rx="5" />
                <circle cx="12" cy="12" r="4.2" />
                <circle cx="17.2" cy="6.8" r="0.6" fill="currentColor" />
              </svg>
            </a>
            <CartButton />
            <select
              value={locale}
              onChange={(e) => switchLocale(e.target.value)}
              className="font-menu transition-opacity duration-300 hover:opacity-70"
              style={{
                fontSize: "14px",
                color: "#FFFFFF",
                fontWeight: "400",
                background: "transparent",
                border: "1px solid rgba(255, 255, 255, 0.3)",
                padding: "6px 12px",
                borderRadius: "4px",
                cursor: "pointer",
              }}
            >
              <option value="en" style={{ color: "#000" }}>
                English
              </option>
              <option value="de" style={{ color: "#000" }}>
                Deutsch
              </option>
            </select>
          </div>
        </div>

        {/* Mobile View */}
        <div
          className="mobile-nav flex justify-between items-center"
          style={{ height: "120px" }}
        >
          {/* Logo Mobile */}
          <Link
            href={`/${locale}`}
            className="transition-opacity duration-300 hover:opacity-80"
          >
            <Image
              src={withBasePath("/adama-svg-logo.svg")}
              alt="Adama - Handmade Vegan Coffee Soap from Munich"
              width={155}
              height={95}
              className="h-[95px] w-auto"
              priority
            />
          </Link>

          <div className="flex items-center" style={{ gap: "20px" }}>
            <CartButton />
            {/* Mobile Menu Button */}
            <button
              className="text-2xl"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              style={{ color: "#FFFFFF" }}
            >
              ☰
            </button>
          </div>
        </div>

        {/* Mobile Menu */}
        {mobileMenuOpen && (
          <div className="mobile-nav pb-4 space-y-3">
            {menuLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="block font-menu"
                style={{
                  fontSize: "16px",
                  color: "#FFFFFF",
                }}
              >
                {link.label}
              </Link>
            ))}
            <a
              href="https://instagram.com/adamasoaps"
              target="_blank"
              rel="noopener noreferrer"
              className="block font-menu"
              style={{
                fontSize: "16px",
                color: "#FFFFFF",
              }}
            >
              {t("instagram")}
            </a>
            <select
              value={locale}
              onChange={(e) => switchLocale(e.target.value)}
              className="font-menu mt-4"
              style={{
                fontSize: "14px",
                color: "#FFFFFF",
                background: "transparent",
                border: "1px solid rgba(255, 255, 255, 0.3)",
                padding: "6px 12px",
                borderRadius: "4px",
              }}
            >
              <option value="en" style={{ color: "#000" }}>
                English
              </option>
              <option value="de" style={{ color: "#000" }}>
                Deutsch
              </option>
            </select>
          </div>
        )}
      </nav>
    </header>
  );
}
