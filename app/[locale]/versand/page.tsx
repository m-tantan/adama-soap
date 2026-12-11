import LegalPage, { LegalLink, type LegalSection } from "@/components/LegalPage";
import { CARRIER, DELIVERY_TIME, SELLER } from "@/lib/legal";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  return locale === "de"
    ? { title: "Versand & Lieferung | Adama Soaps", description: "Versand, Lieferzeit und Zahlung – Adama GbR" }
    : { title: "Shipping & Delivery | Adama Soaps", description: "Shipping, delivery time and payment – Adama GbR" };
}

// Shipping costs: variant A (2,95 €, free from 15 €), charged by our own cart (lib/shop.ts).
const emailLink = <LegalLink href={`mailto:${SELLER.email}`}>{SELLER.email}</LegalLink>;

const content: Record<"de" | "en", { title: string; sections: LegalSection[] }> = {
  de: {
    title: "Versand & Lieferung",
    sections: [
      { heading: "Liefergebiet", body: "Wir liefern derzeit nur innerhalb Deutschlands." },
      {
        heading: "Versandkosten",
        body: "Innerhalb Deutschlands berechnen wir 2,95 € Versandkosten pro Bestellung. Ab einem Bestellwert von 15 € liefern wir versandkostenfrei. Die Versandkosten sehen Sie im Warenkorb, bevor Sie bestellen.",
      },
      {
        heading: "Lieferzeit",
        body: `Die Lieferzeit beträgt ${DELIVERY_TIME.de} nach Zahlungseingang. Wir versenden mit ${CARRIER}. Jede Seife wird bei uns in München von Hand gefertigt; ist ein Produkt vorübergehend nicht vorrätig, informieren wir Sie umgehend per E-Mail.`,
      },
      {
        heading: "Zahlung",
        body: "Sie bezahlen über PayPal. Dort können Sie je nach Verfügbarkeit auch per Lastschrift, Kreditkarte oder Rechnung zahlen. Die Zahlung wird mit Abschluss der Bestellung fällig.",
      },
      {
        heading: "Preise",
        body: "Als Kleinunternehmer im Sinne von § 19 UStG erheben und weisen wir keine Umsatzsteuer aus. Alle Preise sind Endpreise; gegebenenfalls kommen die oben genannten Versandkosten hinzu.",
      },
      { heading: "Verpackung", body: "Wir versenden in Papier und Karton." },
      {
        heading: "Transportschäden",
        body: (
          <>
            Kommt eine Lieferung beschädigt an, melden Sie sich bitte kurz bei {emailLink}. Ihre gesetzlichen Rechte
            bleiben davon unberührt.
          </>
        ),
      },
    ],
  },
  en: {
    title: "Shipping & delivery",
    sections: [
      { heading: "Delivery area", body: "We currently deliver within Germany only." },
      {
        heading: "Shipping costs",
        body: "Within Germany we charge €2.95 shipping per order. Orders of €15 or more ship for free. You see the shipping costs in the cart before you order.",
      },
      {
        heading: "Delivery time",
        body: `Delivery takes ${DELIVERY_TIME.en} after payment is received. We ship with ${CARRIER}. Every soap is made by hand in Munich; if a product is temporarily out of stock, we will let you know by email straight away.`,
      },
      {
        heading: "Payment",
        body: "You pay via PayPal, where, depending on availability, you can also pay by direct debit, credit card or invoice. Payment is due when you place your order.",
      },
      {
        heading: "Prices",
        body: "As a small business under § 19 UStG (German VAT Act), we do not charge or show VAT. All prices are final prices, plus shipping where stated above.",
      },
      { heading: "Packaging", body: "We ship in paper and cardboard." },
      {
        heading: "Transport damage",
        body: (
          <>
            If a parcel arrives damaged, please let us know at {emailLink}. This does not affect your statutory rights.
          </>
        ),
      },
    ],
  },
};

export default async function VersandPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const c = locale === "de" ? content.de : content.en;
  return <LegalPage eyebrow="Legal" title={c.title} sections={c.sections} />;
}
