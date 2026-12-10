import LegalPage, { LegalLink, legalButtonStyle, legalLinkClass } from "@/components/LegalPage";
import Paragraphs from "@/components/Paragraphs";
import { SELLER, asLocale } from "@/lib/legal";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  return locale === "de"
    ? { title: "Vertrag widerrufen | Adama Soaps", description: "Kaufvertrag per E-Mail widerrufen – Adama GbR" }
    : { title: "Withdraw from contract | Adama Soaps", description: "Withdraw from your purchase contract by email – Adama GbR" };
}

// Withdrawals are made by email. The button opens the customer's email app with
// the model withdrawal form's wording already filled in.

function mailto(subject: string, body: string) {
  return `mailto:${SELLER.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

const content = {
  de: {
    title: "Vertrag widerrufen",
    intro: (
      <Paragraphs
        items={[
          <>
            Um Ihren Kaufvertrag zu widerrufen, schreiben Sie uns bitte eine E-Mail an{" "}
            <LegalLink href={`mailto:${SELLER.email}`}>{SELLER.email}</LegalLink>. Bitte geben Sie Ihren Namen, Ihre
            Anschrift, das Bestelldatum und die Bestellnummer oder den PayPal-Transaktionscode an.
          </>,
          <>
            Einzelheiten finden Sie in unserer <LegalLink href="/de/widerruf">Widerrufsbelehrung</LegalLink>.
          </>,
        ]}
      />
    ),
    button: "E-Mail schreiben",
    subject: "Widerruf",
    body: [
      `An ${SELLER.name}, ${SELLER.owners}, ${SELLER.street}, ${SELLER.postcode} ${SELLER.city.de}`,
      "",
      "Hiermit widerrufe ich den von mir abgeschlossenen Vertrag über den Kauf der folgenden Waren:",
      "",
      "Bestellt am / erhalten am:",
      "Bestellnummer oder PayPal-Transaktionscode:",
      "Name:",
      "Anschrift:",
      "Datum:",
    ].join("\n"),
  },
  en: {
    title: "Withdraw from contract",
    intro: (
      <Paragraphs
        items={[
          <>
            To withdraw from your purchase contract, please email us at{" "}
            <LegalLink href={`mailto:${SELLER.email}`}>{SELLER.email}</LegalLink>. Please include your name, your
            address, the order date and the order number or PayPal transaction ID.
          </>,
          <>
            Details are in our <LegalLink href="/en/widerruf">withdrawal information</LegalLink>.
          </>,
        ]}
      />
    ),
    button: "Write an email",
    subject: "Withdrawal",
    body: [
      `To ${SELLER.name}, ${SELLER.owners}, ${SELLER.street}, ${SELLER.postcode} ${SELLER.city.en}, ${SELLER.country.en}`,
      "",
      "I hereby give notice that I withdraw from my contract of sale of the following goods:",
      "",
      "Ordered on / received on:",
      "Order number or PayPal transaction ID:",
      "Name:",
      "Address:",
      "Date:",
    ].join("\n"),
  },
};

export default async function VertragWiderrufenPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const c = content[asLocale(locale)];

  return (
    <LegalPage eyebrow="Legal" title={c.title} intro={c.intro}>
      <a href={mailto(c.subject, c.body)} className={`font-button ${legalLinkClass}`} style={legalButtonStyle}>
        {c.button}
      </a>
    </LegalPage>
  );
}
