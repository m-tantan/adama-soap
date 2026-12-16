"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { useTranslations } from "next-intl";

// Pop-up about the shipping break over the holidays. It shows once per visit:
// closing it lasts until the browser tab is closed, so returning visitors are
// reminded. It disappears by itself once shipping restarts.
// For a future break: change SHOW_UNTIL and the texts under "holidayNotice" in
// messages/*.json, and bump the key so everyone sees the new message.
export const HOLIDAY_NOTICE_KEY = "adama-holiday-notice-2026";
/** First day (Munich time) the pop-up is no longer shown: shipping is back. */
const SHOW_UNTIL = "2027-01-02";

const noSubscription = () => () => {};

/** Not closed during this visit, and shipping has not restarted yet. Always false on the server. */
function shouldShow() {
  return isBeforeEnd() && !sessionStorage.getItem(HOLIDAY_NOTICE_KEY);
}

function isBeforeEnd() {
  const today = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Berlin" }).format(new Date());
  return today < SHOW_UNTIL;
}

export default function HolidayNotice() {
  const t = useTranslations("holidayNotice");
  const show = useSyncExternalStore(noSubscription, shouldShow, () => false);
  const [closed, setClosed] = useState(false);
  const open = show && !closed;
  const dialogRef = useRef<HTMLDivElement>(null);

  function close() {
    sessionStorage.setItem(HOLIDAY_NOTICE_KEY, "closed");
    setClosed(true);
  }

  useEffect(() => {
    if (!open) return;
    dialogRef.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && close();
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  if (!open) return null;

  return (
    <div
      onClick={close}
      style={{
        position: "fixed",
        inset: 0,
        backgroundColor: "rgba(0, 0, 0, 0.6)",
        zIndex: 10000,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "24px",
      }}
    >
      <div
        ref={dialogRef}
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-labelledby="holiday-notice-title"
        aria-describedby="holiday-notice-text"
        onClick={(e) => e.stopPropagation()}
        style={{
          position: "relative",
          width: "100%",
          maxWidth: "440px",
          outline: "none",
          backgroundColor: "rgb(41, 41, 31)",
          border: "1px solid rgba(207, 203, 192, 0.2)",
          borderRadius: "8px",
          padding: "32px 28px 28px",
          boxShadow: "0 4px 24px rgba(0,0,0,0.5)",
          textAlign: "center",
        }}
      >
        <button
          type="button"
          onClick={close}
          aria-label={t("close")}
          style={{
            position: "absolute",
            top: "10px",
            right: "12px",
            background: "none",
            border: "none",
            color: "rgb(207, 203, 192)",
            fontSize: "24px",
            lineHeight: 1,
            cursor: "pointer",
            padding: "4px",
          }}
        >
          ×
        </button>
        <h2
          id="holiday-notice-title"
          className="font-heading"
          style={{ fontSize: "24px", lineHeight: 1.3, color: "#D7D5AC", marginBottom: "16px" }}
        >
          {t("title")}
        </h2>
        <div
          id="holiday-notice-text"
          className="font-body"
          style={{ fontSize: "15px", lineHeight: 1.6, color: "rgb(207, 203, 192)" }}
        >
          <p style={{ marginBottom: "12px" }}>{t("break")}</p>
          <p style={{ marginBottom: "12px" }}>{t("orders")}</p>
          <p style={{ marginBottom: "24px" }}>{t("thanks")}</p>
        </div>
        <button
          type="button"
          onClick={close}
          className="font-button transition-opacity duration-300 hover:opacity-85"
          style={{
            backgroundColor: "#D7D5AC",
            color: "#29291F",
            padding: "12px 36px",
            borderRadius: "300px",
            fontSize: "15px",
            fontWeight: 600,
            border: "none",
            cursor: "pointer",
          }}
        >
          {t("ok")}
        </button>
      </div>
    </div>
  );
}
