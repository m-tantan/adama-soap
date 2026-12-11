"use client";

import { useState, type CSSProperties, type FormEvent } from "react";
import { LegalLink, legalButtonStyle, legalColors, legalLinkClass } from "./LegalPage";
import { RETURN_ADDRESS, SELLER, type Locale } from "@/lib/legal";
import type { WithdrawalReceipt } from "@/lib/withdrawal";

// Online withdrawal function (§ 356a BGB): reached via the "Vertrag widerrufen" link in the
// footer, confirmed with the single "Widerruf bestätigen" button. No reasons are asked for.

type Fields = { name: string; email: string; orderRef: string; orderDate: string; items: string };

const emptyFields: Fields = { name: "", email: "", orderRef: "", orderDate: "", items: "" };

const copy = {
  de: {
    labels: {
      name: "Ihr Name",
      email: "E-Mail-Adresse für die Eingangsbestätigung",
      orderRef: "Bestellnummer oder PayPal-Transaktionscode",
      orderDate: "Bestelldatum",
      items: "Welche Produkte möchten Sie widerrufen? (leer lassen = gesamte Bestellung)",
    },
    required: "Pflichtfeld",
    note: `Mit Klick auf „Widerruf bestätigen“ widerrufen Sie den mit der ${SELLER.name} geschlossenen Vertrag. Sie erhalten sofort eine Eingangsbestätigung per E-Mail.`,
    confirm: "Widerruf bestätigen",
    sending: "Wird gesendet …",
    success: (r: WithdrawalReceipt) =>
      `Vielen Dank. Ihr Widerruf ist am ${r.receivedDate} um ${r.receivedTime} Uhr bei uns eingegangen. Die Eingangsbestätigung haben wir an ${r.email} geschickt. Bitte senden Sie die Ware an: ${SELLER.name}, ${RETURN_ADDRESS.de}.`,
    errors: {
      rate_limited: "Zu viele Versuche. Bitte warten Sie einige Minuten und versuchen Sie es erneut.",
      invalid: "Bitte prüfen Sie Ihre Angaben.",
      generic: "Ihr Widerruf konnte gerade nicht übermittelt werden. Bitte versuchen Sie es erneut oder senden Sie ihn per E-Mail an",
    },
  },
  en: {
    labels: {
      name: "Your name",
      email: "Email address for the acknowledgement of receipt",
      orderRef: "Order number or PayPal transaction ID",
      orderDate: "Order date",
      items: "Which products do you want to withdraw? (leave empty = whole order)",
    },
    required: "required",
    note: `By clicking “Confirm withdrawal” you withdraw from the contract concluded with ${SELLER.name}. You will receive an acknowledgement of receipt by email straight away.`,
    confirm: "Confirm withdrawal",
    sending: "Sending …",
    success: (r: WithdrawalReceipt) =>
      `Thank you. Your withdrawal was received on ${r.receivedDate} at ${r.receivedTime}. We have sent the acknowledgement of receipt to ${r.email}. Please return the goods to: ${SELLER.name}, ${RETURN_ADDRESS.en}.`,
    errors: {
      rate_limited: "Too many attempts. Please wait a few minutes and try again.",
      invalid: "Please check your details.",
      generic: "Your withdrawal could not be sent just now. Please try again, or send it by email to",
    },
  },
};

const fieldOrder: (keyof Fields)[] = ["name", "email", "orderRef", "orderDate", "items"];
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
  const [fields, setFields] = useState<Fields>(emptyFields);
  const [honeypot, setHoneypot] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [receipt, setReceipt] = useState<WithdrawalReceipt | null>(null);

  const onSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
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
    } catch {
      setError("generic");
    } finally {
      setSending(false);
    }
  };

  if (receipt) {
    return (
      <p role="status" aria-live="polite" style={{ color: "#FFFFFF" }}>
        {c.success(receipt)}
      </p>
    );
  }

  return (
    <form onSubmit={onSubmit} className="font-body">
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
          <div key={key} className="mb-5">
            <label htmlFor={id} style={labelStyle}>
              {c.labels[key]}
              {required && (
                <span aria-hidden="true" title={c.required} style={{ color: "#FFFFFF" }}>
                  {" "}*
                </span>
              )}
            </label>
            {key === "items" ? (
              <textarea {...common} rows={2} maxLength={2000} />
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
      <p className="mb-5" style={{ fontSize: "14px", lineHeight: "22px" }}>
        {c.note}
      </p>
      {error && (
        <div
          role="alert"
          className="mb-5"
          style={{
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
      )}
      <button
        type="submit"
        disabled={sending}
        className={`font-button ${legalLinkClass}`}
        style={{ ...legalButtonStyle, opacity: sending ? 0.6 : 1, cursor: sending ? "wait" : "pointer" }}
      >
        {sending ? c.sending : c.confirm}
      </button>
    </form>
  );
}
