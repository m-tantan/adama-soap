import LegalPage, { LegalBody, LegalLink, type LegalSection } from "@/components/LegalPage";
import Paragraphs from "@/components/Paragraphs";
import { DELIVERY_TIME, LEGAL_LAST_UPDATED, SELLER } from "@/lib/legal";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  return locale === "de"
    ? { title: "AGB | Adama Soaps", description: "Allgemeine Geschäftsbedingungen – Adama GbR" }
    : { title: "Terms & Conditions | Adama Soaps", description: "Terms and Conditions – Adama GbR" };
}

// The German text is binding; the English text is a translation.
// Do not change the wording except for the values in lib/legal.ts.

const content: Record<"de" | "en", { title: string; sections: LegalSection[]; updated: string }> = {
  de: {
    title: "Allgemeine Geschäftsbedingungen (AGB)",
    updated: `Stand: ${LEGAL_LAST_UPDATED.de}`,
    sections: [
      {
        heading: "§ 1 Geltungsbereich, Anbieter",
        body: (
          <Paragraphs
            items={[
              "(1) Diese AGB gelten für alle Bestellungen über den Onlineshop unter www.adamasoaps.com.",
              `(2) Vertragspartner ist die ${SELLER.name}, ${SELLER.owners}, ${SELLER.street}, ${SELLER.postcode} ${SELLER.city.de}, E-Mail: ${SELLER.email}.`,
              "(3) Verbraucher ist jede natürliche Person, die ein Rechtsgeschäft zu Zwecken abschließt, die überwiegend weder ihrer gewerblichen noch ihrer selbständigen beruflichen Tätigkeit zugerechnet werden können.",
            ]}
          />
        ),
      },
      {
        heading: "§ 2 Vertragsschluss",
        body: (
          <Paragraphs
            items={[
              "(1) Die Darstellung der Produkte im Onlineshop ist kein rechtlich bindendes Angebot, sondern eine Aufforderung zur Bestellung.",
              "(2) Sie legen Produkte über die Schaltfläche „In den Warenkorb“ in den Warenkorb. Im Warenkorb können Sie Produkte und Mengen prüfen und ändern und sehen die Versandkosten. Über die PayPal-Schaltfläche wählen Sie bei PayPal Zahlungsart und Lieferadresse. Anschließend sehen Sie auf der Seite „Bestellung prüfen“ alle Angaben noch einmal. Bis dahin können Sie Eingabefehler jederzeit korrigieren oder den Vorgang abbrechen.",
              "(3) Mit dem Klick auf die Schaltfläche „Zahlungspflichtig bestellen“ geben Sie ein verbindliches Angebot zum Kauf der Waren im Warenkorb ab. Der Vertrag kommt zustande, sobald die Zahlung über PayPal ausgeführt ist; das bestätigen wir Ihnen unmittelbar auf der Seite und per E-Mail.",
              "(4) Wir senden Ihnen nach der Bestellung eine Bestellbestätigung per E-Mail mit den Vertragsinhalten, diesen AGB und der Widerrufsbelehrung.",
            ]}
          />
        ),
      },
      {
        heading: "§ 3 Vertragssprache, Speicherung des Vertragstextes",
        body: (
          <Paragraphs
            items={[
              "(1) Vertragssprachen sind Deutsch und Englisch; bei Abweichungen gilt die deutsche Fassung.",
              "(2) Wir speichern den Vertragstext. Sie erhalten die Bestelldaten, diese AGB und die Widerrufsbelehrung mit der Bestellbestätigung per E-Mail. Die AGB können Sie jederzeit auf dieser Seite einsehen und ausdrucken.",
            ]}
          />
        ),
      },
      {
        heading: "§ 4 Preise, Versandkosten",
        body: (
          <Paragraphs
            items={[
              "(1) Alle Preise sind Endpreise. Als Kleinunternehmer im Sinne von § 19 UStG erheben und weisen wir keine Umsatzsteuer aus.",
              <>
                (2) Hinzu kommen Versandkosten von 2,95 € pro Bestellung; ab 15 € Bestellwert liefern wir
                versandkostenfrei. Einzelheiten stehen auf der Seite „
                <LegalLink href="/de/versand">Versand</LegalLink>“ angegeben und werden vor Abschluss der Bestellung
                angezeigt.
              </>,
            ]}
          />
        ),
      },
      {
        heading: "§ 5 Zahlung",
        body: "Die Zahlung erfolgt über PayPal (PayPal (Europe) S.à r.l. et Cie, S.C.A., 22-24 Boulevard Royal, L-2449 Luxembourg). Es gelten ergänzend die Nutzungsbedingungen von PayPal. Der Kaufpreis ist mit Vertragsschluss fällig.",
      },
      {
        heading: "§ 6 Lieferung",
        body: (
          <Paragraphs
            items={[
              "(1) Wir liefern nur innerhalb Deutschlands.",
              `(2) Die Lieferzeit beträgt ${DELIVERY_TIME.de} nach Zahlungseingang, sofern beim Produkt nicht anders angegeben.`,
              "(3) Ist ein bestelltes Produkt wider Erwarten nicht verfügbar, informieren wir Sie unverzüglich und erstatten bereits geleistete Zahlungen umgehend.",
            ]}
          />
        ),
      },
      {
        heading: "§ 7 Widerrufsrecht",
        body: (
          <>
            Verbrauchern steht ein gesetzliches Widerrufsrecht zu. Einzelheiten finden Sie in unserer
            Widerrufsbelehrung unter <LegalLink href="/de/widerruf">www.adamasoaps.com/de/widerruf</LegalLink>. Den
            Widerruf können Sie über die Funktion „Vertrag widerrufen“ (Link im Seitenfuß jeder Seite) oder z. B. per
            E-Mail an <LegalLink href={`mailto:${SELLER.email}`}>{SELLER.email}</LegalLink> erklären.
          </>
        ),
      },
      { heading: "§ 8 Gewährleistung", body: "Es gilt das gesetzliche Mängelhaftungsrecht." },
      {
        heading: "§ 9 Hinweise zu den Produkten",
        body: "Unsere Seifen sind Naturprodukte und werden von Hand gefertigt. Kleine Abweichungen in Farbe, Form und Gewicht sind daher möglich. Die vollständigen Inhaltsstoffe stehen auf der jeweiligen Produktseite.",
      },
    ],
  },
  en: {
    title: "Terms and Conditions",
    updated: `Last updated: ${LEGAL_LAST_UPDATED.en}`,
    sections: [
      {
        heading: "§ 1 Scope, seller",
        body: (
          <Paragraphs
            items={[
              "(1) These terms apply to all orders placed in the online shop at www.adamasoaps.com.",
              `(2) Your contract partner is ${SELLER.name}, ${SELLER.owners}, ${SELLER.street}, ${SELLER.postcode} ${SELLER.city.en}, ${SELLER.country.en}, email: ${SELLER.email}.`,
              "(3) A consumer is any natural person who enters into a legal transaction for purposes that are predominantly outside their trade, business or profession.",
            ]}
          />
        ),
      },
      {
        heading: "§ 2 Conclusion of contract",
        body: (
          <Paragraphs
            items={[
              "(1) The products shown in the online shop are not a legally binding offer but an invitation to order.",
              "(2) You add products to the cart with the “Add to cart” button. In the cart you can check and change products and quantities and see the shipping costs. With the PayPal button you choose your payment method and delivery address at PayPal. You then see all details again on the “Review your order” page. Until then, you can correct input errors or cancel at any time.",
              "(3) By clicking the “Place order and pay” button (German: „Zahlungspflichtig bestellen“), you make a binding offer to buy the goods in your cart. The contract is concluded once payment via PayPal has been carried out; we confirm this immediately on the page and by email.",
              "(4) After your order, we send you an order confirmation by email with the contract details, these terms and the withdrawal information.",
            ]}
          />
        ),
      },
      {
        heading: "§ 3 Contract language, storage of the contract text",
        body: (
          <Paragraphs
            items={[
              "(1) The contract languages are German and English; in case of differences, the German version prevails.",
              "(2) We store the contract text. You receive the order details, these terms and the withdrawal information with the order confirmation email. You can view and print these terms on this page at any time.",
            ]}
          />
        ),
      },
      {
        heading: "§ 4 Prices, shipping costs",
        body: (
          <Paragraphs
            items={[
              "(1) All prices are final prices. As a small business under § 19 UStG (German VAT Act), we do not charge or show VAT.",
              <>
                (2) Shipping costs of €2.95 per order are added; orders of €15 or more ship for free. Details are on the “<LegalLink href="/en/versand">Shipping</LegalLink>” page and shown before you complete your order.
              </>,
            ]}
          />
        ),
      },
      {
        heading: "§ 5 Payment",
        body: "Payment is made via PayPal (PayPal (Europe) S.à r.l. et Cie, S.C.A., 22-24 Boulevard Royal, L-2449 Luxembourg). PayPal's terms of use also apply. The purchase price is due when the contract is concluded.",
      },
      {
        heading: "§ 6 Delivery",
        body: (
          <Paragraphs
            items={[
              "(1) We deliver within Germany only.",
              `(2) Delivery takes ${DELIVERY_TIME.en} after payment is received, unless stated otherwise on the product.`,
              "(3) If an ordered product is unexpectedly unavailable, we will inform you without delay and refund any payment made immediately.",
            ]}
          />
        ),
      },
      {
        heading: "§ 7 Right of withdrawal",
        body: (
          <>
            Consumers have a statutory right of withdrawal. Details are in our withdrawal information at{" "}
            <LegalLink href="/en/widerruf">www.adamasoaps.com/en/widerruf</LegalLink>. You can withdraw using the “Withdraw from contract”
            function (link in the footer of every page) or, for example, by email to{" "}
            <LegalLink href={`mailto:${SELLER.email}`}>{SELLER.email}</LegalLink>.
          </>
        ),
      },
      { heading: "§ 8 Warranty", body: "Statutory warranty rights apply." },
      {
        heading: "§ 9 Product notes",
        body: "Our soaps are natural products made by hand, so small variations in colour, shape and weight are possible. Full ingredient lists are on each product page.",
      },
    ],
  },
};

export default async function AgbPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const c = locale === "de" ? content.de : content.en;
  return (
    <LegalPage eyebrow="Legal" title={c.title} sections={c.sections}>
      <LegalBody>
        <p>{c.updated}</p>
      </LegalBody>
    </LegalPage>
  );
}
