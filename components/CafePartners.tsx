"use client";

import { useTranslations } from "next-intl";
import PartnerMap from "./PartnerMap";

// The partners themselves are in data/partners.ts.
export default function CafePartners() {
  const t = useTranslations();

  return (
    <section
      style={{
        paddingTop: "72px",
        paddingBottom: "72px",
        backgroundColor: "#29291F",
      }}
    >
      <div className="max-w-[1100px] mx-auto px-6 lg:px-8">
        <p
          className="font-heading text-center mb-3"
          style={{
            fontSize: "14px",
            color: "rgb(207, 203, 192)",
            letterSpacing: "0.15em",
            textTransform: "uppercase",
          }}
        >
          ☕ {t("cafePartners.ourPartners")}
        </p>
        <h2
          className="font-title font-bold text-center mb-14"
          style={{
            fontSize: "36px",
            lineHeight: "1.3em",
            color: "#FFFFFF",
            letterSpacing: "-0.01em",
          }}
        >
          {t("cafePartners.title")}
        </h2>

        <PartnerMap />
      </div>
    </section>
  );
}
