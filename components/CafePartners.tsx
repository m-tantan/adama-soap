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

        <div className="flex justify-center mt-12">
          {/* Join Us CTA */}
          <a
            href="https://docs.google.com/forms/d/1U8a2jbLYp4Rx-kO04PvKSqe6hvEqEA05pNa6qL37wIQ/viewform"
            target="_blank"
            rel="noopener noreferrer"
            className="group relative overflow-hidden rounded-2xl transition-all duration-300 hover:-translate-y-1 block w-full max-w-[420px]"
            style={{
              background: "linear-gradient(145deg, rgba(191,192,126,0.15), rgba(191,192,126,0.05))",
              border: "1px dashed rgba(191,192,126,0.4)",
            }}
          >
            <div className="p-5 flex flex-col h-full">
              <div
                className="flex items-center justify-center rounded-xl mb-4 transition-all duration-300 group-hover:scale-105"
                style={{
                  width: "36px",
                  height: "36px",
                  background: "linear-gradient(135deg, rgba(191,192,126,0.4), rgba(191,192,126,0.2))",
                  border: "1px dashed rgba(191,192,126,0.5)",
                }}
              >
                <span style={{ fontSize: "17px" }}>+</span>
              </div>
              <h3
                className="font-heading mb-2"
                style={{ fontSize: "15px", color: "rgb(191,192,126)", fontWeight: "600" }}
              >
                {t("cafePartners.joinTitle")}
              </h3>
              <p style={{ fontSize: "12px", color: "rgb(207, 203, 192)", lineHeight: "1.5" }}>
                {t("cafePartners.joinText")}
              </p>

            </div>
          </a>
        </div>
      </div>
    </section>
  );
}
