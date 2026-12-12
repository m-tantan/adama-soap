"use client";

import { useRef, useState, type CSSProperties } from "react";
import { useTranslations } from "next-intl";
import { mapArea, partners, type Partner, type PartnerLocation } from "@/data/partners";
import { withBasePath } from "@/lib/utils";

// Map of our partners with the list next to it. Pointing at (or tapping) a partner
// in the list, or a pin, opens that place on the map. The map is our own drawing
// (scripts/generate-partner-map.mjs), so no data goes to Google before someone
// clicks the directions link.

const PIN_COLORS = { cafe: "#D7D5AC", shop: "#E0A36A" };
const muted = "rgb(207, 203, 192)";

type Place = { partner: Partner; location: PartnerLocation };

const places: Place[] = partners.flatMap((partner) => partner.locations.map((location) => ({ partner, location })));

/** Position on the map in percent. */
function position({ lat, lon }: PartnerLocation) {
  return {
    x: ((lon - mapArea.west) / (mapArea.east - mapArea.west)) * 100,
    y: ((mapArea.north - lat) / (mapArea.north - mapArea.south)) * 100,
  };
}

function directionsUrl({ partner, location }: Place) {
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${partner.name}, ${location.address}`)}`;
}

function Popup({ place }: { place: Place }) {
  const t = useTranslations("cafePartners");
  const { x, y } = position(place.location);
  const below = y < 45;
  // Near the left or right edge the box grows towards the middle of the map.
  const shift = x < 30 ? "-24px" : x > 70 ? "calc(-100% + 24px)" : "-50%";
  const style: CSSProperties = {
    left: `${x}%`,
    top: `${y}%`,
    transform: `translate(${shift}, ${below ? "18px" : "calc(-100% - 18px)"})`,
    width: "max-content",
    maxWidth: "230px",
    backgroundColor: "#F5F5DC",
    color: "#29291F",
    borderRadius: "8px",
    padding: "10px 14px",
    boxShadow: "0 6px 20px rgba(0, 0, 0, 0.45)",
    zIndex: 20,
  };
  return (
    <div data-testid="map-popup" className="absolute" style={style}>
      <p className="font-heading" style={{ fontSize: "15px", lineHeight: "20px", fontWeight: 600 }}>
        {place.partner.name}
      </p>
      <p className="font-body" style={{ fontSize: "13px", lineHeight: "18px" }}>
        {place.location.address}
      </p>
      <a
        href={directionsUrl(place)}
        target="_blank"
        rel="noopener noreferrer"
        className="font-body transition-opacity duration-300 hover:opacity-70"
        style={{ fontSize: "13px", lineHeight: "22px", fontWeight: 600, textDecoration: "underline", textUnderlineOffset: "3px" }}
      >
        {t("openInMaps")}
      </a>
    </div>
  );
}

export default function PartnerMap() {
  const t = useTranslations("cafePartners");
  const [active, setActive] = useState<Place | null>(null);
  const mapRef = useRef<HTMLDivElement>(null);

  const show = (partner: Partner, location: PartnerLocation) =>
    setActive(places.find((p) => p.partner === partner && p.location === location) ?? null);

  // On phones the map is above the list: bring it back into view after a tap.
  const showAndScroll = (partner: Partner, location: PartnerLocation) => {
    show(partner, location);
    const map = mapRef.current;
    if (map && map.getBoundingClientRect().top < 110) map.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const groups = [
    { type: "cafe" as const, title: t("cafes") },
    { type: "shop" as const, title: t("sustainabilityPartners") },
  ];

  return (
    <div className="grid lg:grid-cols-[3fr_2fr] gap-8 items-start">
      <div className="lg:sticky lg:top-[120px]">
        <div ref={mapRef} className="relative scroll-mt-[136px]" style={{ aspectRatio: "1200 / 899" }}>
          {/* eslint-disable-next-line @next/next/no-img-element -- plain SVG, nothing to optimise */}
          <img
            src={withBasePath("/images/partner-map.svg")}
            alt={t("mapAlt")}
            loading="lazy"
            // On small screens the popup can cover other pins: a tap on the map closes it.
            onClick={() => setActive(null)}
            className="absolute inset-0 w-full h-full object-cover rounded-2xl"
            style={{ border: "1px solid rgba(255, 255, 255, 0.12)" }}
          />
          {places.map((place) => {
            const { x, y } = position(place.location);
            const selected = active === place;
            const related = active?.partner === place.partner;
            return (
              <button
                key={place.location.address}
                type="button"
                aria-label={`${place.partner.name}, ${place.location.address}`}
                aria-pressed={selected}
                onMouseEnter={() => setActive(place)}
                onFocus={() => setActive(place)}
                onClick={() => setActive(place)}
                className="absolute flex items-center justify-center cursor-pointer"
                style={{
                  left: `${x}%`,
                  top: `${y}%`,
                  width: "28px",
                  height: "28px",
                  transform: "translate(-50%, -50%)",
                  zIndex: selected ? 10 : 5,
                }}
              >
                <span
                  className="block rounded-full transition-transform duration-300"
                  style={{
                    width: "16px",
                    height: "16px",
                    backgroundColor: PIN_COLORS[place.partner.type],
                    border: "2px solid #29291F",
                    boxShadow: selected ? "0 0 0 4px rgba(255, 255, 255, 0.45)" : "0 1px 4px rgba(0, 0, 0, 0.6)",
                    transform: related ? "scale(1.4)" : "scale(1)",
                  }}
                />
              </button>
            );
          })}
          {active && <Popup place={active} />}
        </div>
        <p className="font-body mt-2" style={{ fontSize: "12px", lineHeight: "18px", color: muted }}>
          {t("mapData")}{" "}
          <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer" style={{ textDecoration: "underline" }}>
            © OpenStreetMap
          </a>
        </p>
      </div>

      <div>
        {groups.map((group) => (
          <div key={group.type} className="mb-6">
            <h3
              className="font-heading flex items-center gap-2 mb-2"
              style={{ fontSize: "14px", lineHeight: "20px", color: muted, letterSpacing: "0.1em", textTransform: "uppercase" }}
            >
              <span aria-hidden="true" className="inline-block rounded-full" style={{ width: "10px", height: "10px", backgroundColor: PIN_COLORS[group.type] }} />
              {group.title}
            </h3>
            <ul>
              {partners
                .filter((partner) => partner.type === group.type)
                .map((partner) => (
                  <li
                    key={partner.name}
                    onMouseEnter={() => show(partner, partner.locations[0])}
                    className="rounded-lg transition-colors duration-300 px-3 py-2"
                    style={{
                      backgroundColor: active?.partner === partner ? "rgba(255, 255, 255, 0.1)" : "transparent",
                      borderBottom: "1px solid rgba(255, 255, 255, 0.08)",
                    }}
                  >
                    <div className="flex flex-wrap items-baseline justify-between gap-x-3">
                      <span className="font-heading" style={{ fontSize: "16px", lineHeight: "24px", color: "#FFFFFF", fontWeight: 600 }}>
                        {partner.name}
                      </span>
                      <a
                        href={partner.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={`${partner.name}: ${partner.linkLabel}`}
                        className="font-body transition-opacity duration-300 hover:opacity-70"
                        style={{ fontSize: "13px", lineHeight: "24px", color: "rgb(191, 192, 126)" }}
                      >
                        {partner.linkLabel} →
                      </a>
                    </div>
                    {partner.locations.map((location) => (
                      <button
                        key={location.address}
                        type="button"
                        onMouseEnter={() => show(partner, location)}
                        onFocus={() => show(partner, location)}
                        onClick={() => showAndScroll(partner, location)}
                        className="block w-full text-left font-body cursor-pointer"
                        style={{
                          fontSize: "13px",
                          lineHeight: "24px",
                          color: active?.location === location ? "#FFFFFF" : muted,
                        }}
                      >
                        {location.address}
                      </button>
                    ))}
                  </li>
                ))}
            </ul>
          </div>
        ))}

        {/* Invitation for new partners, the same size as a list entry */}
        <a
          href="https://docs.google.com/forms/d/1U8a2jbLYp4Rx-kO04PvKSqe6hvEqEA05pNa6qL37wIQ/viewform"
          target="_blank"
          rel="noopener noreferrer"
          className="block rounded-lg px-3 py-2 transition-opacity duration-300 hover:opacity-70"
          style={{ border: "1px dashed rgba(191, 192, 126, 0.5)", backgroundColor: "rgba(191, 192, 126, 0.08)" }}
        >
          <span className="font-heading block" style={{ fontSize: "16px", lineHeight: "24px", color: "rgb(191, 192, 126)", fontWeight: 600 }}>
            + {t("joinTitle")}
          </span>
          <span className="font-body block" style={{ fontSize: "13px", lineHeight: "20px", color: muted }}>
            {t("joinText")}
          </span>
        </a>
      </div>
    </div>
  );
}
