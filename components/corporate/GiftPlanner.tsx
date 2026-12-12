"use client";

import { createContext, useContext, useState, type CSSProperties, type FormEvent, type ReactNode } from "react";
import Image from "next/image";
import { useTranslations } from "next-intl";
import { LegalLink, legalButtonStyle, legalLinkClass, legalSecondaryButtonStyle } from "@/components/LegalPage";
import {
  GIFT_TAX_LIMIT_CENTS,
  MAX_GIFT_QUANTITY,
  estimateGift,
  giftAddOns,
  giftPlans,
  volumeDiscounts,
  EARLY_BIRD_PERCENT,
} from "@/data/corporateGifts";
import { SELLER, formatPrice, type Locale } from "@/lib/legal";
import { MAX_LOGO_BYTES, giftTypes, logoExtension, minQuantity, occasions, todayInBerlin } from "@/lib/quoteRequest";
import { withBasePath } from "@/lib/utils";

// Gift set cards, price calculator and quote form. They share the chosen set and
// quantity, so the form is already filled in when a visitor gets there. The page
// sections between the calculator and the form are passed in as children.

const fieldStyle: CSSProperties = {
  width: "100%",
  backgroundColor: "#29291F",
  color: "#FFFFFF",
  border: "1px solid rgba(215, 213, 172, 0.3)",
  borderRadius: "5px",
  padding: "10px 12px",
  fontSize: "15px",
  lineHeight: "24px",
  colorScheme: "dark",
};

const labelStyle: CSSProperties = {
  display: "block",
  fontSize: "14px",
  lineHeight: "20px",
  color: "rgb(230, 228, 204)",
  marginBottom: "6px",
};

const noteStyle: CSSProperties = { fontSize: "14px", lineHeight: "1.5em", color: "rgb(207, 203, 192)" };

const titleStyle: CSSProperties = {
  fontSize: "37px",
  lineHeight: "1.2em",
  color: "#FFFFFF",
  letterSpacing: "-0.02em",
};

const alertStyle: CSSProperties = {
  color: "#FFFFFF",
  fontSize: "15px",
  lineHeight: "22px",
  border: "1px solid rgba(237, 28, 36, 0.6)",
  backgroundColor: "rgba(237, 28, 36, 0.12)",
  borderRadius: "5px",
  padding: "12px 16px",
};

const ChooseGiftContext = createContext<(type: string) => void>(() => {});

/** Opens the quote form with "Wholesale" selected. */
export function WholesaleButton() {
  const choose = useContext(ChooseGiftContext);
  const t = useTranslations("corporateGifts.wholesale");
  return (
    <a
      href="#quote"
      onClick={() => choose("wholesale")}
      className={`font-button flex-none ${legalLinkClass}`}
      style={legalSecondaryButtonStyle}
    >
      {t("cta")}
    </a>
  );
}

function Field({ id, label, required, wide, children }: { id: string; label: string; required?: boolean; wide?: boolean; children: ReactNode }) {
  return (
    <div className={wide ? "md:col-span-2" : undefined}>
      <label htmlFor={id} className="font-body" style={labelStyle}>
        {label}
        {required && <span aria-hidden="true"> *</span>}
      </label>
      {children}
    </div>
  );
}

export default function GiftPlanner({ locale, children }: { locale: Locale; children: ReactNode }) {
  const t = useTranslations("corporateGifts");
  const price = (cents: number) => formatPrice(cents / 100, locale);

  // Calculator
  const [planId, setPlanId] = useState<string>("duo");
  const [quantity, setQuantity] = useState("50");
  const [addOns, setAddOns] = useState<string[]>([]);
  const [earlyBird, setEarlyBird] = useState(false);

  // Quote form: follows the calculator, but can be changed on its own.
  const [giftType, setGiftType] = useState<string>("duo");
  const [formQuantity, setFormQuantity] = useState("50");
  const [status, setStatus] = useState<"idle" | "sending" | "sent">("idle");
  const [error, setError] = useState<string | null>(null);

  const plan = giftPlans.find((p) => p.id === planId)!;
  const count = Number(quantity);
  const estimate = quantity.trim() === "" ? null : estimateGift(planId, count, addOns, earlyBird);
  const tooFew = !estimate && Number.isInteger(count) && count < plan.minQuantity;

  const choosePlan = (id: string) => {
    setPlanId(id);
    setGiftType(id);
    // Raise the quantity to the minimum of the chosen set where needed.
    if (Number(quantity) < minQuantity(id)) changeQuantity(String(minQuantity(id)));
    else setFormQuantity(quantity);
  };

  const changeQuantity = (value: string) => {
    setQuantity(value);
    setFormQuantity(value);
  };

  const toggleAddOn = (id: string) =>
    setAddOns((current) => (current.includes(id) ? current.filter((a) => a !== id) : [...current, id]));

  const isSet = giftPlans.some((p) => p.id === giftType);
  const extraNames = [
    ...giftAddOns.filter((a) => addOns.includes(a.id)).map((a) => a.name[locale]),
    ...(earlyBird ? [t("calculator.earlyBird")] : []),
  ];

  const onSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const logo = data.get("logo");
    if (logo instanceof File && logo.size > 0 && (!logoExtension(logo.name) || logo.size > MAX_LOGO_BYTES)) {
      setError("logo");
      return;
    }
    if (String(data.get("neededBy")) < todayInBerlin()) {
      setError("date");
      return;
    }
    data.set("locale", locale);
    if (isSet) {
      addOns.forEach((id) => data.append("addOns", id));
      data.set("earlyBird", String(earlyBird));
    }
    setStatus("sending");
    setError(null);
    try {
      const res = await fetch("/api/quote", { method: "POST", body: data });
      if (res.ok) {
        setStatus("sent");
        return;
      }
      const body = await res.json().catch(() => ({}));
      if (body?.fields?.includes("logo")) setError("logo");
      else setError(body?.error === "invalid" || body?.error === "rate_limited" ? body.error : "generic");
    } catch {
      setError("generic");
    }
    setStatus("idle");
  };

  return (
    <ChooseGiftContext.Provider value={setGiftType}>
      {/* Gift sets */}
      <section id="gifts" className="scroll-mt-32" style={{ backgroundColor: "#4D4B36", paddingTop: "64px", paddingBottom: "64px" }}>
        <div className="max-w-[980px] mx-auto px-6 lg:px-8">
          <h2 className="font-title font-bold mb-4" style={titleStyle}>
            {t("plans.title")}
          </h2>
          <p className="font-body mb-8" style={{ fontSize: "17px", lineHeight: "1.5em", color: "#FFFFFF" }}>
            {t("plans.text")}
          </p>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {giftPlans.map((p) => (
              <article
                key={p.id}
                data-plan={p.id}
                className="bg-white/10 rounded-lg overflow-hidden flex flex-col"
                style={p.highlighted ? { outline: "2px solid #D7D5AC" } : undefined}
              >
                <div className="relative aspect-square flex items-center justify-center" style={{ backgroundColor: "#403F2B" }}>
                  {p.badge && (
                    <span
                      className="absolute top-3 right-3 z-10 font-heading px-3 py-1 rounded-full"
                      style={{ backgroundColor: "#D7D5AC", color: "#29291F", fontSize: "13px", lineHeight: "18px", fontWeight: 600 }}
                    >
                      {p.badge[locale]}
                    </span>
                  )}
                  {p.image ? (
                    <Image
                      src={withBasePath(p.image)}
                      alt={p.name[locale]}
                      fill
                      className="object-cover"
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                    />
                  ) : (
                    <span className="font-body" style={noteStyle}>
                      {t("plans.photoSoon")}
                    </span>
                  )}
                </div>
                <div className="p-5 flex flex-col flex-1">
                  <h3 className="font-heading mb-2" style={{ fontSize: "20px", lineHeight: "1.4em", color: "#FFFFFF", fontWeight: 600 }}>
                    {p.name[locale]}
                  </h3>
                  <p className="font-body mb-4" style={{ fontSize: "15px", lineHeight: "1.5em", color: "#FFFFFF" }}>
                    {p.contents[locale]}
                  </p>
                  <div className="mt-auto">
                    <p className="font-title font-bold" style={{ fontSize: "25px", lineHeight: "1.4em", color: "#F5F5DC" }}>
                      {price(p.priceCents)}
                    </p>
                    <p className="font-body mb-4" style={noteStyle}>
                      {t("plans.perPiece", { min: p.minQuantity })}
                    </p>
                    <a
                      href="#calculator"
                      onClick={() => choosePlan(p.id)}
                      aria-label={`${t("plans.choose")}: ${p.name[locale]}`}
                      className={`font-button w-full text-center ${legalLinkClass}`}
                      style={{ ...(p.highlighted ? legalButtonStyle : legalSecondaryButtonStyle), padding: "10px 16px" }}
                    >
                      {t("plans.choose")}
                    </a>
                  </div>
                </div>
              </article>
            ))}
          </div>
          <p className="font-body mt-6" style={noteStyle}>
            {t("plans.note")}
          </p>

          {/* Price calculator */}
          <div id="calculator" className="scroll-mt-32 rounded-lg mt-12 p-6 md:p-8" style={{ backgroundColor: "#403F2B" }}>
            <h3 className="font-title font-bold mb-6" style={{ ...titleStyle, fontSize: "28px" }}>
              {t("calculator.title")}
            </h3>
            <div className="grid md:grid-cols-2 gap-8">
              <div>
                <div className="grid grid-cols-2 gap-4">
                  <Field id="calc-plan" label={t("calculator.plan")}>
                    <select id="calc-plan" value={planId} onChange={(e) => choosePlan(e.target.value)} style={fieldStyle}>
                      {giftPlans.map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.name[locale]}
                        </option>
                      ))}
                    </select>
                  </Field>
                  <Field id="calc-quantity" label={t("calculator.quantity")}>
                    <input
                      id="calc-quantity"
                      type="number"
                      inputMode="numeric"
                      min={plan.minQuantity}
                      max={MAX_GIFT_QUANTITY}
                      value={quantity}
                      onChange={(e) => changeQuantity(e.target.value)}
                      aria-invalid={!estimate}
                      aria-describedby="calc-result"
                      style={fieldStyle}
                    />
                  </Field>
                </div>
                <p className="font-body mt-3" style={noteStyle}>
                  {[...volumeDiscounts]
                    .reverse()
                    .map((d) => t("calculator.volume", { percent: d.percent, from: d.fromQuantity }))
                    .join(" · ")}
                </p>
                <fieldset className="mt-5">
                  <legend className="font-body" style={labelStyle}>
                    {t("calculator.extras")}
                  </legend>
                  {giftAddOns.map((a) => (
                    <label key={a.id} className="font-body flex gap-3 mb-3 cursor-pointer" style={{ fontSize: "15px", lineHeight: "22px", color: "#FFFFFF" }}>
                      <input
                        type="checkbox"
                        className="mt-1 flex-none"
                        checked={addOns.includes(a.id)}
                        onChange={() => toggleAddOn(a.id)}
                      />
                      <span>
                        {a.name[locale]} (+{price(a.priceCents)} {a.unit[locale]})
                      </span>
                    </label>
                  ))}
                  <label className="font-body flex gap-3 cursor-pointer" style={{ fontSize: "15px", lineHeight: "22px", color: "#FFFFFF" }}>
                    <input type="checkbox" className="mt-1 flex-none" checked={earlyBird} onChange={(e) => setEarlyBird(e.target.checked)} />
                    <span>
                      {t("calculator.earlyBird")} ({t("calculator.off", { percent: EARLY_BIRD_PERCENT })})
                    </span>
                  </label>
                </fieldset>
              </div>

              <div id="calc-result" aria-live="polite" className="rounded-lg p-6" style={{ backgroundColor: "#29291F" }}>
                {estimate ? (
                  <>
                    <p className="font-body" style={noteStyle}>
                      {t("calculator.unit")}
                    </p>
                    <p data-testid="gift-unit" className="font-title font-bold" style={{ fontSize: "25px", lineHeight: "1.4em", color: "#FFFFFF" }}>
                      {price(estimate.unitCents)}
                    </p>
                    {estimate.discountPercent > 0 && (
                      <p className="font-body" style={noteStyle}>
                        {t("calculator.discount", { percent: estimate.discountPercent })}
                      </p>
                    )}
                    <p className="font-body mt-4" style={noteStyle}>
                      {t("calculator.total")}
                    </p>
                    <p data-testid="gift-total" className="font-title font-bold" style={{ fontSize: "37px", lineHeight: "1.2em", color: "#F5F5DC" }}>
                      {price(estimate.totalCents)}
                    </p>
                    {estimate.unitCents > GIFT_TAX_LIMIT_CENTS && (
                      <p className="font-body mt-4" style={{ ...noteStyle, color: "#FFFFFF" }}>
                        {t("calculator.overLimit")}
                      </p>
                    )}
                    <a href="#quote" className={`font-button mt-6 ${legalLinkClass}`} style={legalButtonStyle}>
                      {t("calculator.cta")}
                    </a>
                  </>
                ) : (
                  <p className="font-body" style={alertStyle}>
                    {tooFew
                      ? t("calculator.belowMin", { min: plan.minQuantity })
                      : t("calculator.invalid", { max: MAX_GIFT_QUANTITY })}
                  </p>
                )}
                <p className="font-body mt-6" style={noteStyle}>
                  {t("calculator.note")}
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {children}

      {/* Quote form */}
      <section id="quote" className="scroll-mt-24" style={{ backgroundColor: "#4D4B36", paddingTop: "64px", paddingBottom: "64px" }}>
        <div className="max-w-[980px] mx-auto px-6 lg:px-8 grid md:grid-cols-3 gap-8">
          <div>
            <h2 className="font-title font-bold mb-4" style={titleStyle}>
              {t("form.title")}
            </h2>
            <p className="font-body mb-6" style={{ fontSize: "17px", lineHeight: "1.5em", color: "#FFFFFF" }}>
              {t("form.text")}
            </p>
            <p className="font-body" style={{ ...noteStyle, color: "#FFFFFF" }}>
              {t("form.talk")}
              <br />
              <LegalLink href={`mailto:${SELLER.email}`}>{SELLER.email}</LegalLink>
            </p>
          </div>

          <div className="md:col-span-2">
            {status === "sent" ? (
              <p role="status" className="font-body rounded-lg p-6" style={{ fontSize: "17px", lineHeight: "1.5em", color: "#FFFFFF", backgroundColor: "#403F2B" }}>
                {t("form.success")}
              </p>
            ) : (
              <form onSubmit={onSubmit} className="font-body grid md:grid-cols-2 gap-5">
                <Field id="quote-company" label={t("form.company")} required>
                  <input id="quote-company" name="company" required maxLength={200} autoComplete="organization" style={fieldStyle} />
                </Field>
                <Field id="quote-name" label={t("form.name")} required>
                  <input id="quote-name" name="name" required maxLength={200} autoComplete="name" style={fieldStyle} />
                </Field>
                <Field id="quote-email" label={t("form.email")} required>
                  <input id="quote-email" name="email" type="email" required maxLength={254} autoComplete="email" style={fieldStyle} />
                </Field>
                <Field id="quote-phone" label={t("form.phone")}>
                  <input id="quote-phone" name="phone" type="tel" maxLength={60} autoComplete="tel" style={fieldStyle} />
                </Field>
                <Field id="quote-type" label={t("form.giftType")} required>
                  <select id="quote-type" name="giftType" value={giftType} onChange={(e) => setGiftType(e.target.value)} style={fieldStyle}>
                    {giftTypes.map((type) => (
                      <option key={type} value={type}>
                        {giftPlans.find((p) => p.id === type)?.name[locale] ??
                          t(type === "wholesale" ? "form.wholesale" : "form.unsure")}
                      </option>
                    ))}
                  </select>
                </Field>
                <Field id="quote-quantity" label={t("form.quantity")} required>
                  <input
                    id="quote-quantity"
                    name="quantity"
                    type="number"
                    inputMode="numeric"
                    required
                    min={minQuantity(giftType)}
                    max={MAX_GIFT_QUANTITY}
                    value={formQuantity}
                    onChange={(e) => setFormQuantity(e.target.value)}
                    style={fieldStyle}
                  />
                </Field>
                <Field id="quote-occasion" label={t("form.occasion")} required>
                  <select id="quote-occasion" name="occasion" required defaultValue="" style={fieldStyle}>
                    <option value="" disabled>
                      {t("form.choose")}
                    </option>
                    {occasions.map((o) => (
                      <option key={o} value={o}>
                        {t(`form.occasions.${o}`)}
                      </option>
                    ))}
                  </select>
                </Field>
                <Field id="quote-date" label={t("form.neededBy")} required>
                  <input id="quote-date" name="neededBy" type="date" required style={fieldStyle} />
                </Field>
                <Field id="quote-logo" label={t("form.logo")} wide>
                  <input id="quote-logo" name="logo" type="file" accept=".png,.svg,.pdf" style={fieldStyle} />
                </Field>
                <Field id="quote-message" label={t("form.message")} wide>
                  <textarea
                    id="quote-message"
                    name="message"
                    rows={4}
                    maxLength={3000}
                    placeholder={t("form.messagePlaceholder")}
                    style={fieldStyle}
                  />
                </Field>
                {/* Honeypot: hidden from people and screen readers */}
                <div aria-hidden="true" style={{ position: "absolute", left: "-10000px", width: 1, height: 1, overflow: "hidden" }}>
                  <label htmlFor="quote-website">Website</label>
                  <input id="quote-website" name="website" tabIndex={-1} autoComplete="off" />
                </div>
                <div className="md:col-span-2">
                  {isSet && extraNames.length > 0 && (
                    <p className="mb-4" style={{ ...noteStyle, color: "#FFFFFF" }}>
                      {t("form.extras", { list: extraNames.join(", ") })}
                    </p>
                  )}
                  <p className="mb-5" style={noteStyle}>
                    {t.rich("form.privacy", {
                      link: (chunks) => <LegalLink href={`/${locale}/datenschutz`}>{chunks}</LegalLink>,
                    })}
                  </p>
                  {error && (
                    <div role="alert" className="mb-5" style={alertStyle}>
                      {t(`form.errors.${error}`)}
                      {error === "generic" && (
                        <>
                          {" "}
                          <LegalLink href={`mailto:${SELLER.email}`}>{SELLER.email}</LegalLink>.
                        </>
                      )}
                    </div>
                  )}
                  <button
                    type="submit"
                    disabled={status === "sending"}
                    className={`font-button ${legalLinkClass}`}
                    style={{ ...legalButtonStyle, opacity: status === "sending" ? 0.6 : 1 }}
                  >
                    {status === "sending" ? t("form.sending") : t("form.send")}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      </section>
    </ChooseGiftContext.Provider>
  );
}
