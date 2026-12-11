import type { CSSProperties, ReactNode } from "react";
import Link from "next/link";

// Shared layout for Impressum, Datenschutz, AGB, Versand and Widerruf,
// so every legal page looks the same.

export const legalColors = {
  background: "#29291F",
  text: "rgb(207, 203, 192)",
  heading: "#FFFFFF",
};

export const legalLinkStyle: CSSProperties = {
  color: "#FFFFFF",
  textDecoration: "underline",
  textUnderlineOffset: "4px",
};

export const legalLinkClass = "transition-opacity duration-300 hover:opacity-70";

const smallCapsStyle: CSSProperties = {
  fontSize: "12px",
  textTransform: "uppercase",
  letterSpacing: "0.1em",
  color: legalColors.text,
};

export interface LegalSection {
  heading: string;
  body: ReactNode;
  /** Optional larger heading that starts a new part of the page above this section. */
  chapter?: string;
}

export function LegalLink({
  href,
  children,
  external = false,
}: {
  href: string;
  children: ReactNode;
  external?: boolean;
}) {
  if (external || href.startsWith("mailto:") || href.startsWith("http") || href.endsWith(".pdf")) {
    return (
      <a
        href={href}
        className={legalLinkClass}
        style={legalLinkStyle}
        {...(href.startsWith("http") ? { target: "_blank", rel: "noopener noreferrer" } : {})}
      >
        {children}
      </a>
    );
  }
  return (
    <Link href={href} className={legalLinkClass} style={legalLinkStyle}>
      {children}
    </Link>
  );
}

/** Pill-shaped light button used for the main action on legal pages. */
export const legalButtonStyle: CSSProperties = {
  display: "inline-block",
  backgroundColor: "#D7D5AC",
  color: "#29291F",
  padding: "12px 28px",
  borderRadius: "300px",
  fontSize: "15px",
  lineHeight: "20px",
  fontWeight: 600,
  border: "none",
  cursor: "pointer",
};

/** Outlined variant for secondary actions. */
export const legalSecondaryButtonStyle: CSSProperties = {
  ...legalButtonStyle,
  backgroundColor: "transparent",
  color: "#FFFFFF",
  border: "1px solid rgba(207, 203, 192, 0.5)",
};

export function LegalSectionHeading({ children }: { children: ReactNode }) {
  return (
    <h2 className="font-body mb-3" style={smallCapsStyle}>
      {children}
    </h2>
  );
}

export function LegalBody({ children }: { children: ReactNode }) {
  return (
    <div className="font-body leading-relaxed" style={{ fontSize: "15px", color: legalColors.text }}>
      {children}
    </div>
  );
}

export default function LegalPage({
  eyebrow = "Legal",
  title,
  intro,
  sections = [],
  children,
}: {
  eyebrow?: string;
  title: string;
  intro?: ReactNode;
  sections?: LegalSection[];
  children?: ReactNode;
}) {
  return (
    <main className="min-h-screen px-6 py-20" style={{ backgroundColor: legalColors.background }}>
      <div className="max-w-2xl mx-auto">
        <p className="font-body mb-4" style={smallCapsStyle}>
          {eyebrow}
        </p>
        <h1
          className="font-title font-bold mb-12"
          style={{ fontSize: "37px", lineHeight: "1.2em", color: legalColors.heading }}
        >
          {title}
        </h1>
        {intro && (
          <div className="mb-10">
            <LegalBody>{intro}</LegalBody>
          </div>
        )}
        {sections.map((section, i) => (
          <div key={i}>
            {section.chapter && (
              <h2
                className="font-title font-bold mb-8 pt-12"
                style={{
                  fontSize: "28px",
                  lineHeight: "1.2em",
                  color: legalColors.heading,
                  borderTop: "1px solid rgba(207, 203, 192, 0.2)",
                }}
              >
                {section.chapter}
              </h2>
            )}
            <section className={i < sections.length - 1 || children ? "mb-10" : ""}>
              <LegalSectionHeading>{section.heading}</LegalSectionHeading>
              <LegalBody>{section.body}</LegalBody>
            </section>
          </div>
        ))}
        {children}
      </div>
    </main>
  );
}
