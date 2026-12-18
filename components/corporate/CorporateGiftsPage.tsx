import type { CSSProperties, ReactNode } from "react";
import Image from "next/image";
import { getMessages, getTranslations } from "next-intl/server";
import { legalButtonStyle, legalLinkClass, legalSecondaryButtonStyle } from "@/components/LegalPage";
import { corporateClients, googleReviews } from "@/data/corporateGifts";
import { asLocale } from "@/lib/legal";
import { withBasePath } from "@/lib/utils";
import GiftPlanner, { WholesaleButton } from "./GiftPlanner";

// Corporate gifts page: /en/corporate-gifts and /de/firmengeschenke.
// Texts: messages/en.json and messages/de.json → "corporateGifts".
// Prices, sets and reviews: data/corporateGifts.ts.

const OLIVE = "#4D4B36";
const DARK = "#29291F";
const bodyText: CSSProperties = { fontSize: "17px", lineHeight: "1.5em", color: "#FFFFFF" };
const smallText: CSSProperties = { fontSize: "14px", lineHeight: "1.5em", color: "rgb(207, 203, 192)" };

const PATHS = { en: "corporate-gifts", de: "firmengeschenke" };
const CATALOGUES = {
  en: "/catalogue/Adama_Corporate_Gifts.pdf",
  de: "/catalogue/Adama_Firmengeschenke.pdf",
};

type Item = { title: string; text: string };

export async function corporateGiftsMetadata(localeParam: string) {
  const locale = asLocale(localeParam);
  const t = await getTranslations({ locale, namespace: "corporateGifts.meta" });
  return {
    title: t("title"),
    description: t("description"),
    alternates: {
      canonical: `/${locale}/${PATHS[locale]}`,
      languages: { en: `/en/${PATHS.en}`, de: `/de/${PATHS.de}` },
    },
  };
}

function Section({ background, children }: { background: string; children: ReactNode }) {
  return (
    <section style={{ backgroundColor: background, paddingTop: "64px", paddingBottom: "64px" }}>
      <div className="max-w-[980px] mx-auto px-6 lg:px-8">{children}</div>
    </section>
  );
}

function SectionTitle({ children }: { children: ReactNode }) {
  return (
    <h2
      className="font-title font-bold mb-8"
      style={{ fontSize: "37px", lineHeight: "1.2em", color: "#FFFFFF", letterSpacing: "-0.02em" }}
    >
      {children}
    </h2>
  );
}

function ItemTitle({ children }: { children: ReactNode }) {
  return (
    <h3 className="font-heading mb-2" style={{ fontSize: "20px", lineHeight: "1.4em", color: "#F5F5DC", fontWeight: 600 }}>
      {children}
    </h3>
  );
}

export default async function CorporateGiftsPage({ locale: localeParam }: { locale: string }) {
  const locale = asLocale(localeParam);
  const t = await getTranslations({ locale, namespace: "corporateGifts" });
  const messages = (await getMessages({ locale })).corporateGifts as {
    trust: Item[];
    why: { items: Item[] };
    occasions: { items: string[] };
    how: { steps: Item[] };
    faq: { items: { q: string; a: string }[] };
  };

  return (
    <>
      {/* Opening section */}
      <section
        className="relative overflow-hidden"
        style={{ backgroundColor: OLIVE, paddingTop: "100px", paddingBottom: "100px" }}
      >
        <div className="absolute inset-0 z-0">
          <Image
            src={withBasePath("/images/hero-soaps.jpg")}
            alt=""
            fill
            className="object-cover"
            style={{ opacity: 0.2 }}
            sizes="100vw"
            priority
          />
        </div>
        <div className="max-w-[980px] mx-auto px-6 lg:px-8 text-center relative z-10">
          <p
            className="font-body mb-4"
            style={{ fontSize: "13px", lineHeight: "1.5em", textTransform: "uppercase", letterSpacing: "0.1em", color: "#F5F5DC" }}
          >
            {t("hero.eyebrow")}
          </p>
          <h1
            className="font-title font-bold mb-6 text-[40px] md:text-[55px]"
            style={{ lineHeight: "1.2em", letterSpacing: "-0.02em", color: "#FFFFFF" }}
          >
            {t("hero.title")}
          </h1>
          <p className="font-heading max-w-[700px] mx-auto mb-8" style={{ fontSize: "20px", lineHeight: "1.5em", color: "#FFFFFF" }}>
            {t("hero.text")}
          </p>
          <div className="flex flex-wrap justify-center gap-4">
            <a href="#quote" className={`font-button ${legalLinkClass}`} style={legalButtonStyle}>
              {t("hero.quote")}
            </a>
            <a
              href={withBasePath(CATALOGUES[locale])}
              download
              className={`font-button ${legalLinkClass}`}
              style={legalSecondaryButtonStyle}
            >
              {t("hero.catalogue")} (PDF)
            </a>
          </div>
        </div>
      </section>

      {/* Reasons to trust us */}
      <section style={{ backgroundColor: "#403F2B", paddingTop: "32px", paddingBottom: "32px" }}>
        <ul className="max-w-[980px] mx-auto px-6 lg:px-8 grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
          {messages.trust.map((item) => (
            <li key={item.title}>
              <p className="font-title font-bold" style={{ fontSize: "22px", lineHeight: "1.4em", color: "#FFFFFF" }}>
                {item.title}
              </p>
              <p className="font-body" style={smallText}>
                {item.text}
              </p>
            </li>
          ))}
        </ul>
      </section>

      {/* Why Adama */}
      <Section background={DARK}>
        <SectionTitle>{t("why.title")}</SectionTitle>
        <div className="grid md:grid-cols-3 gap-6">
          {messages.why.items.map((item) => (
            <div key={item.title} className="bg-white/10 rounded-lg p-6">
              <ItemTitle>{item.title}</ItemTitle>
              <p className="font-body" style={{ ...bodyText, fontSize: "15px" }}>
                {item.text}
              </p>
            </div>
          ))}
        </div>
        <p className="font-body mt-6" style={smallText}>
          {t("why.taxNote")}
        </p>
      </Section>

      {/* Gift sets, calculator and (below the sections in between) the quote form */}
      <GiftPlanner locale={locale}>
        {/* Company orders: the photo fills the section, a dark fade keeps the text readable */}
        {corporateClients.map((client, i) => (
          <section key={client.name} className="relative overflow-hidden" style={{ backgroundColor: DARK }}>
            {/* Phones: photo on top. Larger screens: photo on the right. */}
            <div className="absolute inset-x-0 top-0 h-[430px] md:h-auto md:bottom-0 md:left-[36%]">
              <Image
                src={withBasePath(client.image)}
                alt=""
                fill
                className="object-cover"
                style={{ objectPosition: "50% 42%" }}
                sizes="(max-width: 768px) 100vw, 64vw"
              />
              <div
                className="absolute inset-0 md:hidden"
                style={{ background: "linear-gradient(to top, rgb(41, 41, 31) 2%, rgba(41, 41, 31, 0) 45%)" }}
              />
              <div
                className="absolute inset-0 hidden md:block"
                style={{ background: "linear-gradient(to right, rgb(41, 41, 31) 2%, rgba(41, 41, 31, 0) 45%)" }}
              />
            </div>
            <div className="relative max-w-[980px] mx-auto px-6 lg:px-8 flex flex-col md:justify-center md:min-h-[560px] pt-[400px] pb-16 md:pt-16">
              <div className="md:max-w-[380px]">
                {i === 0 && <SectionTitle>{t("clients.title")}</SectionTitle>}
                {client.quote && (
                  <blockquote className="mb-6">
                    <span
                      aria-hidden="true"
                      className="font-title block"
                      style={{ fontSize: "72px", lineHeight: "1", height: "40px", color: "#D7D5AC" }}
                    >
                      “
                    </span>
                    {client.quote[locale].map((paragraph, n) => (
                      <p
                        key={paragraph}
                        className={n === 0 ? "font-heading mb-3" : "font-body"}
                        style={n === 0 ? { fontSize: "22px", lineHeight: "1.45em", color: "#F5F5DC" } : bodyText}
                      >
                        {paragraph}
                      </p>
                    ))}
                  </blockquote>
                )}
                <div style={client.quote && { borderTop: "1px solid rgba(215, 213, 172, 0.4)", paddingTop: "20px" }}>
                  <h3 className="font-title font-bold mb-1" style={{ fontSize: "20px", lineHeight: "1.3em", color: "#FFFFFF" }}>
                    {client.name}
                  </h3>
                  <p className="font-heading mb-3" style={{ fontSize: "15px", lineHeight: "1.5em", color: "#D7D5AC", fontWeight: 600 }}>
                    {client.order[locale]}
                  </p>
                  <p className="font-body" style={smallText}>
                    {client.text[locale]}
                    {client.quote && locale === "en" && ` ${t("clients.translated")}`}
                  </p>
                </div>
              </div>
            </div>
          </section>
        ))}

        <Section background={OLIVE}>
          <SectionTitle>{t("occasions.title")}</SectionTitle>
          <ul className="flex flex-wrap gap-3">
            {messages.occasions.items.map((item) => (
              <li
                key={item}
                className="font-body rounded-full"
                style={{ fontSize: "15px", lineHeight: "20px", color: "#FFFFFF", border: "1px solid rgba(255, 255, 255, 0.35)", padding: "10px 18px" }}
              >
                {item}
              </li>
            ))}
          </ul>
        </Section>

        <Section background={DARK}>
          <SectionTitle>{t("how.title")}</SectionTitle>
          <ol className="grid md:grid-cols-4 gap-8">
            {messages.how.steps.map((step, i) => (
              <li key={step.title} style={{ borderTop: "1px solid #D7D5AC", paddingTop: "16px" }}>
                <p className="font-title font-bold mb-2" aria-hidden="true" style={{ fontSize: "37px", lineHeight: "1.2em", color: "#D7D5AC" }}>
                  {i + 1}
                </p>
                <ItemTitle>{step.title}</ItemTitle>
                <p className="font-body" style={{ ...bodyText, fontSize: "15px" }}>
                  {step.text}
                </p>
              </li>
            ))}
          </ol>
          <p className="font-body bg-white/10 rounded-lg mt-10 px-6 py-4" style={bodyText}>
            {t.rich("how.deadline", { strong: (chunks) => <strong style={{ color: "#F5F5DC" }}>{chunks}</strong> })}
          </p>
        </Section>

        <Section background={OLIVE}>
          <SectionTitle>{t("reviews.title")}</SectionTitle>
          <div className="grid md:grid-cols-3 gap-6">
            {googleReviews.map((review) => (
              <figure key={review.name} className="bg-white/10 rounded-lg p-6">
                <div role="img" aria-label={t("reviews.stars")} style={{ color: "#D7D5AC", fontSize: "18px", lineHeight: "24px" }}>
                  ★★★★★
                </div>
                <blockquote lang="en" className="font-body my-3" style={bodyText}>
                  “{review.text}”
                </blockquote>
                <figcaption className="font-body" style={smallText}>
                  {review.name} · {t("reviews.source")}
                </figcaption>
              </figure>
            ))}
          </div>
          <p className="font-body mt-6" style={smallText}>
            {t("reviews.note")}
          </p>
        </Section>

        <Section background={DARK}>
          <div className="md:flex items-center justify-between gap-12">
            <div>
              <SectionTitle>{t("wholesale.title")}</SectionTitle>
              <p className="font-body mb-6 md:mb-0" style={bodyText}>
                {t("wholesale.text")}
              </p>
            </div>
            <WholesaleButton />
          </div>
        </Section>
      </GiftPlanner>

      {/* Questions */}
      <Section background={DARK}>
        <SectionTitle>{t("faq.title")}</SectionTitle>
        {messages.faq.items.map((item) => (
          <details key={item.q} style={{ borderBottom: "1px solid rgba(207, 203, 192, 0.2)", padding: "16px 0" }}>
            <summary className="font-heading cursor-pointer" style={{ ...bodyText, fontWeight: 600 }}>
              {item.q}
            </summary>
            <p className="font-body mt-3" style={{ ...bodyText, fontSize: "15px", color: "rgb(207, 203, 192)" }}>
              {item.a}
            </p>
          </details>
        ))}
      </Section>
    </>
  );
}
