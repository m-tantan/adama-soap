"use client";

import { useState, type CSSProperties, type FormEvent } from "react";
import {
  LegalBody,
  LegalLink,
  LegalSectionHeading,
  legalButtonStyle,
  legalColors,
  legalLinkClass,
  legalSecondaryButtonStyle,
} from "./LegalPage";
import { RETURN_ADDRESS, SELLER, type Locale } from "@/lib/legal";
import { formatOrderDate, type WithdrawalReceipt } from "@/lib/withdrawal";

type Fields = {
  name: string;
  email: string;
  orderRef: string;
  orderDate: string;
  items: string;
  message: string;
};

const emptyFields: Fields = { name: "", email: "", orderRef: "", orderDate: "", items: "", message: "" };

const copy = {
  de: {
    labels: {
      name: "Ihr Name",
      email: "E-Mail-Adresse für die Eingangsbestätigung",
      orderRef: "Bestellnummer oder PayPal-Transaktionscode",
      orderDate: "Bestelldatum",
      items: "Welche Produkte möchten Sie widerrufen? (leer = gesamte Bestellung)",
      message: "Nachricht (optional)",
    },
    required: "Pflichtfeld",
    continue: "Weiter",
    reviewHeading: "Bitte prüfen Sie Ihre Angaben",
    reviewIntro:
      "Mit Klick auf „Widerruf bestätigen“ widerrufen Sie den Vertrag. Wir senden Ihnen sofort eine Eingangsbestätigung per E-Mail.",
    statement: `„Hiermit widerrufe ich den mit der ${SELLER.name} geschlossenen Vertrag.“`,
    wholeOrder: "gesamte Bestellung",
    edit: "Bearbeiten",
    confirm: "Widerruf bestätigen",
    sending: "Wird gesendet …",
    successHeading: "Widerruf eingegangen",
    success: (r: WithdrawalReceipt) =>
      `Vielen Dank. Ihr Widerruf ist am ${r.receivedDate} um ${r.receivedTime} Uhr bei uns eingegangen. Wir haben Ihnen eine Eingangsbestätigung an ${r.email} geschickt. Bitte senden Sie die Ware an: ${SELLER.name}, ${RETURN_ADDRESS.de}.`,
    errors: {
      rate_limited: "Zu viele Versuche. Bitte warten Sie einige Minuten und versuchen Sie es erneut.",
      invalid: "Bitte prüfen Sie Ihre Angaben.",
      generic: "Ihr Widerruf konnte gerade nicht übermittelt werden. Bitte versuchen Sie es erneut oder senden Sie Ihren Widerruf per E-Mail an",
    },
  },
  en: {
    labels: {
      name: "Your name",
      email: "Email address for the acknowledgement of receipt",
      orderRef: "Order number or PayPal transaction ID",
      orderDate: "Order date",
      items: "Which products do you want to withdraw? (empty = whole order)",
      message: "Message (optional)",
    },
    required: "required",
    continue: "Continue",
    reviewHeading: "Please check your details",
    reviewIntro:
      "By clicking “Confirm withdrawal” you withdraw from the contract. We will email you an acknowledgement of receipt straight away.",
    statement: `“I hereby withdraw from the contract concluded with ${SELLER.name}.”`,
    wholeOrder: "whole order",
    edit: "Edit",
    confirm: "Confirm withdrawal",
    sending: "Sending …",
    successHeading: "Withdrawal received",
    success: (r: WithdrawalReceipt) =>
      `Thank you. Your withdrawal was received on ${r.receivedDate} at ${r.receivedTime}. We have sent an acknowledgement of receipt to ${r.email}. Please return the goods to: ${SELLER.name}, ${RETURN_ADDRESS.en}.`,
    errors: {
      rate_limited: "Too many attempts. Please wait a few minutes and try again.",
      invalid: "Please check your details.",
      generic: "Your withdrawal could not be sent just now. Please try again, or send your withdrawal by email to",
    },
  },
};

const fieldOrder: (keyof Fields)[] = ["name", "email", "orderRef", "orderDate", "items", "message"];
const requiredFields: (keyof Fields)[] = ["name", "email", "orderDate"];

const inputStyle: CSSProperties = {
  width: "100%",
  backgroundColor: "rgba(255, 255, 255, 0.04)",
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
  color: legalColors.text,
  marginBottom: "6px",
};

function todayIso() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

export default function WithdrawalForm({ locale }: { locale: Locale }) {
  const c = copy[locale];
  const [step, setStep] = useState<"form" | "review" | "done">("form");
  const [fields, setFields] = useState<Fields>(emptyFields);
  const [honeypot, setHoneypot] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [receipt, setReceipt] = useState<WithdrawalReceipt | null>(null);

  const goTo = (next: typeof step) => {
    setStep(next);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const onContinue = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);
    goTo("review");
  };

  const onConfirm = async () => {
    setSending(true);
    setError(null);
    try {
      const res = await fetch("/api/withdrawal", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...fields, locale, website: honeypot }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        const key = data?.error as keyof typeof c.errors | undefined;
        setError(key && key in c.errors && key !== "generic" ? c.errors[key] : "generic");
        return;
      }
      setReceipt(data as WithdrawalReceipt);
      goTo("done");
    } catch {
      setError("generic");
    } finally {
      setSending(false);
    }
  };

  if (step === "done" && receipt) {
    return (
      <section role="status" aria-live="polite">
        <LegalSectionHeading>{c.successHeading}</LegalSectionHeading>
        <LegalBody>
          <p>{c.success(receipt)}</p>
        </LegalBody>
      </section>
    );
  }

  const displayValue = (key: keyof Fields) => {
    const v = fields[key].trim();
    if (key === "orderDate" && v) return formatOrderDate(v, locale);
    if (key === "items" && !v) return c.wholeOrder;
    return v || "–";
  };

  const errorBox = error && (
    <div
      role="alert"
      className="font-body mb-6"
      style={{
        fontSize: "15px",
        lineHeight: "24px",
        color: "#FFFFFF",
        border: "1px solid rgba(237, 28, 36, 0.6)",
        backgroundColor: "rgba(237, 28, 36, 0.12)",
        borderRadius: "5px",
        padding: "12px 16px",
      }}
    >
      {error === "generic" ? (
        <>
          {c.errors.generic} <LegalLink href={`mailto:${SELLER.email}`}>{SELLER.email}</LegalLink>.
        </>
      ) : (
        error
      )}
    </div>
  );

  if (step === "review") {
    return (
      <section>
        <LegalSectionHeading>{c.reviewHeading}</LegalSectionHeading>
        <LegalBody>
          <p className="mb-6">{c.reviewIntro}</p>
          <p className="mb-4" style={{ color: "#FFFFFF" }}>
            {c.statement}
          </p>
          <dl className="mb-8">
            {fieldOrder.map((key) => (
              <div key={key} className="mb-3">
                <dt style={{ fontSize: "13px", color: "rgba(207, 203, 192, 0.75)" }}>{c.labels[key]}</dt>
                <dd style={{ color: "#FFFFFF", whiteSpace: "pre-wrap", overflowWrap: "anywhere" }}>
                  {displayValue(key)}
                </dd>
              </div>
            ))}
          </dl>
        </LegalBody>
        {errorBox}
        <div className="flex flex-wrap items-center" style={{ gap: "16px" }}>
          <button
            type="button"
            onClick={onConfirm}
            disabled={sending}
            className={`font-button ${legalLinkClass}`}
            style={{ ...legalButtonStyle, opacity: sending ? 0.6 : 1, cursor: sending ? "wait" : "pointer" }}
          >
            {sending ? c.sending : c.confirm}
          </button>
          <button
            type="button"
            onClick={() => goTo("form")}
            disabled={sending}
            className={`font-button ${legalLinkClass}`}
            style={legalSecondaryButtonStyle}
          >
            {c.edit}
          </button>
        </div>
      </section>
    );
  }

  return (
    <form onSubmit={onContinue} className="font-body">
      {fieldOrder.map((key) => {
        const required = requiredFields.includes(key);
        const id = `withdrawal-${key}`;
        const common = {
          id,
          name: key,
          required,
          value: fields[key],
          onChange: (e: { target: { value: string } }) => setFields((f) => ({ ...f, [key]: e.target.value })),
          style: inputStyle,
        };
        return (
          <div key={key} className="mb-6">
            <label htmlFor={id} style={labelStyle}>
              {c.labels[key]}
              {required && (
                <span aria-hidden="true" title={c.required} style={{ color: "#FFFFFF" }}>
                  {" "}*
                </span>
              )}
            </label>
            {key === "items" || key === "message" ? (
              <textarea {...common} rows={key === "items" ? 3 : 4} maxLength={key === "items" ? 2000 : 4000} />
            ) : (
              <input
                {...common}
                type={key === "email" ? "email" : key === "orderDate" ? "date" : "text"}
                autoComplete={key === "name" ? "name" : key === "email" ? "email" : "off"}
                max={key === "orderDate" ? todayIso() : undefined}
                maxLength={key === "email" ? 254 : 200}
              />
            )}
          </div>
        );
      })}
      {/* Honeypot: hidden from people and screen readers */}
      <div aria-hidden="true" style={{ position: "absolute", left: "-10000px", width: 1, height: 1, overflow: "hidden" }}>
        <label htmlFor="withdrawal-website">Website</label>
        <input
          id="withdrawal-website"
          name="website"
          tabIndex={-1}
          autoComplete="off"
          value={honeypot}
          onChange={(e) => setHoneypot(e.target.value)}
        />
      </div>
      <button type="submit" className={`font-button ${legalLinkClass}`} style={legalButtonStyle}>
        {c.continue}
      </button>
    </form>
  );
}
