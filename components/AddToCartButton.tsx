"use client";

import Link from "next/link";
import { useState, type CSSProperties } from "react";
import { useLocale, useTranslations } from "next-intl";
import { addToCart } from "@/lib/cartStore";
import { MAX_QUANTITY, availableScents, isScent, needsScents, scentName, type Scent } from "@/lib/shop";

const selectStyle: CSSProperties = {
  backgroundColor: "rgb(41, 41, 31)",
  color: "#D7D5AC",
  border: "1px solid rgba(215, 213, 172, 0.3)",
  borderRadius: "5px",
  padding: "10px 12px",
  fontSize: "15px",
  lineHeight: "24px",
  cursor: "pointer",
  width: "100%",
  colorScheme: "dark",
};

const labelStyle: CSSProperties = { color: "#D7D5AC", fontSize: "14px", fontWeight: 500, display: "block", marginBottom: "6px" };

const buttonStyle: CSSProperties = {
  backgroundColor: "#D7D5AC",
  color: "#29291F",
  padding: "13px 32px",
  borderRadius: "300px",
  fontSize: "16px",
  fontWeight: 600,
  border: "none",
  cursor: "pointer",
};

export default function AddToCartButton({ slug }: { slug: string }) {
  const locale = useLocale();
  const t = useTranslations("cart");
  const tp = useTranslations("product");
  const withScents = needsScents(slug);
  const [quantity, setQuantity] = useState(1);
  const [scents, setScents] = useState<[Scent | "", Scent | ""]>(["", ""]);
  const [added, setAdded] = useState(false);
  const [showScentError, setShowScentError] = useState(false);

  const scentsChosen = !withScents || (scents[0] !== "" && scents[1] !== "");

  const onAdd = () => {
    if (!scentsChosen) {
      setShowScentError(true);
      return;
    }
    addToCart({
      slug,
      quantity,
      ...(withScents ? { scents: [scents[0] as Scent, scents[1] as Scent] } : {}),
    });
    setAdded(true);
  };

  const setScent = (index: 0 | 1, value: string) => {
    setScents((current) => {
      const next: [Scent | "", Scent | ""] = [...current];
      next[index] = isScent(value) ? value : "";
      return next;
    });
    setAdded(false);
    setShowScentError(false);
  };

  return (
    <div className="font-body" style={{ maxWidth: "360px" }}>
      {withScents && (
        <fieldset className="mb-4">
          <legend style={labelStyle}>{t("chooseScents")}</legend>
          <div className="grid grid-cols-2" style={{ gap: "12px" }}>
            {([0, 1] as const).map((i) => (
              <div key={i}>
                <label htmlFor={`scent-${i}`} className="sr-only">
                  {i === 0 ? t("soap1") : t("soap2")}
                </label>
                <select
                  id={`scent-${i}`}
                  value={scents[i]}
                  onChange={(e) => setScent(i, e.target.value)}
                  style={selectStyle}
                  aria-invalid={showScentError && scents[i] === ""}
                >
                  <option value="">{i === 0 ? t("soap1") : t("soap2")}: {t("choose")}</option>
                  {availableScents().map((s) => (
                    <option key={s} value={s}>
                      {scentName(s)}
                    </option>
                  ))}
                </select>
              </div>
            ))}
          </div>
          {showScentError && (
            <p role="alert" className="mt-2" style={{ fontSize: "13px", color: "#FFFFFF" }}>
              {t("scentsRequired")}
            </p>
          )}
        </fieldset>
      )}

      <div className="flex items-end" style={{ gap: "12px" }}>
        <div style={{ width: "96px" }}>
          <label htmlFor="quantity" style={labelStyle}>
            {t("quantity")}
          </label>
          <select
            id="quantity"
            value={quantity}
            onChange={(e) => {
              setQuantity(Number(e.target.value));
              setAdded(false);
            }}
            style={selectStyle}
          >
            {Array.from({ length: MAX_QUANTITY }, (_, i) => i + 1).map((n) => (
              <option key={n} value={n}>
                {n}
              </option>
            ))}
          </select>
        </div>
        <button
          type="button"
          onClick={onAdd}
          className="font-button transition-opacity duration-300 hover:opacity-85"
          style={{ ...buttonStyle, flex: 1, opacity: scentsChosen ? 1 : 0.75 }}
        >
          {tp("addToCart")}
        </button>
      </div>

      {added && (
        <p role="status" className="mt-3" style={{ fontSize: "14px", color: "#FFFFFF" }}>
          ✓ {t("added")} ·{" "}
          <Link
            href={`/${locale}/warenkorb`}
            className="transition-opacity duration-300 hover:opacity-70"
            style={{ textDecoration: "underline", textUnderlineOffset: "3px" }}
          >
            {t("toCart")}
          </Link>
        </p>
      )}
    </div>
  );
}
