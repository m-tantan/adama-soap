import Link from "next/link";
import LegalPage, {
  LegalLink,
  legalButtonStyle,
  legalLinkClass,
  legalSecondaryButtonStyle,
  type LegalSection,
} from "@/components/LegalPage";
import Paragraphs from "@/components/Paragraphs";
import { RETURN_ADDRESS, SELLER, withdrawalUrl } from "@/lib/legal";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  return locale === "de"
    ? { title: "Widerrufsbelehrung | Adama Soaps", description: "Widerrufsbelehrung und Muster-Widerrufsformular – Adama GbR" }
    : { title: "Right of withdrawal | Adama Soaps", description: "Right of withdrawal and model withdrawal form – Adama GbR" };
}

// Statutory model text (Anlage 1 zu Art. 246a § 1 Abs. 2 Satz 2 EGBGB), including the
// block for the online withdrawal function (§ 356a BGB). The German text is binding.
// Do not change the wording except for the values in lib/legal.ts.

const sellerDe = `${SELLER.name}, ${SELLER.owners}, ${SELLER.street}, ${SELLER.postcode} ${SELLER.city.de}, E-Mail: ${SELLER.email}`;
const sellerEn = `${SELLER.name}, ${SELLER.owners}, ${SELLER.street}, ${SELLER.postcode} ${SELLER.city.en}, ${SELLER.country.en}, email: ${SELLER.email}`;

function FormLines({ lines }: { lines: string[] }) {
  return (
    <>
      {lines.map((line, i) => (
        <span key={i} className="block">
          – {line}
        </span>
      ))}
    </>
  );
}

const content: Record<
  "de" | "en",
  { title: string; intro: string; sections: LegalSection[]; pdf: string; withdraw: string }
> = {
  de: {
    title: "Widerrufsbelehrung",
    intro:
      "Verbraucher haben ein vierzehntägiges Widerrufsrecht. Verbraucher ist jede natürliche Person, die ein Rechtsgeschäft zu Zwecken abschließt, die überwiegend weder ihrer gewerblichen noch ihrer selbständigen beruflichen Tätigkeit zugerechnet werden können.",
    sections: [
      {
        heading: "Widerrufsrecht",
        body: (
          <Paragraphs
            items={[
              "Sie haben das Recht, binnen vierzehn Tagen ohne Angabe von Gründen diesen Vertrag zu widerrufen.",
              "Die Widerrufsfrist beträgt vierzehn Tage ab dem Tag, an dem Sie oder ein von Ihnen benannter Dritter, der nicht der Beförderer ist, die Waren in Besitz genommen haben bzw. hat.",
              `Um Ihr Widerrufsrecht auszuüben, müssen Sie uns (${sellerDe}) mittels einer eindeutigen Erklärung (z. B. ein mit der Post versandter Brief oder E-Mail) über Ihren Entschluss, diesen Vertrag zu widerrufen, informieren. Sie können dafür das beigefügte Muster-Widerrufsformular verwenden, das jedoch nicht vorgeschrieben ist.`,
              <>
                Sie können Ihr Widerrufsrecht auch online unter{" "}
                <LegalLink href="/de/vertrag-widerrufen">{withdrawalUrl("de")}</LegalLink> (Schaltfläche „Vertrag
                widerrufen“ im Seitenfuß jeder Seite) ausüben. Wenn Sie diese Online-Funktion nutzen, übermitteln wir
                Ihnen auf einem dauerhaften Datenträger (z. B. durch eine E-Mail) unverzüglich eine Eingangsbestätigung
                mit Informationen zum Inhalt der Widerrufserklärung sowie dem Datum und der Uhrzeit ihres Eingangs.
              </>,
              "Zur Wahrung der Widerrufsfrist reicht es aus, dass Sie die Mitteilung über die Ausübung des Widerrufsrechts vor Ablauf der Widerrufsfrist absenden.",
            ]}
          />
        ),
      },
      {
        heading: "Folgen des Widerrufs",
        body: (
          <Paragraphs
            items={[
              "Wenn Sie diesen Vertrag widerrufen, haben wir Ihnen alle Zahlungen, die wir von Ihnen erhalten haben, einschließlich der Lieferkosten (mit Ausnahme der zusätzlichen Kosten, die sich daraus ergeben, dass Sie eine andere Art der Lieferung als die von uns angebotene, günstigste Standardlieferung gewählt haben), unverzüglich und spätestens binnen vierzehn Tagen ab dem Tag zurückzuzahlen, an dem die Mitteilung über Ihren Widerruf dieses Vertrags bei uns eingegangen ist. Für diese Rückzahlung verwenden wir dasselbe Zahlungsmittel, das Sie bei der ursprünglichen Transaktion eingesetzt haben, es sei denn, mit Ihnen wurde ausdrücklich etwas anderes vereinbart; in keinem Fall werden Ihnen wegen dieser Rückzahlung Entgelte berechnet.",
              "Wir können die Rückzahlung verweigern, bis wir die Waren wieder zurückerhalten haben oder bis Sie den Nachweis erbracht haben, dass Sie die Waren zurückgesandt haben, je nachdem, welches der frühere Zeitpunkt ist.",
              `Sie haben die Waren unverzüglich und in jedem Fall spätestens binnen vierzehn Tagen ab dem Tag, an dem Sie uns über den Widerruf dieses Vertrags unterrichten, an uns (${SELLER.name}, ${RETURN_ADDRESS.de}) zurückzusenden oder zu übergeben. Die Frist ist gewahrt, wenn Sie die Waren vor Ablauf der Frist von vierzehn Tagen absenden.`,
              "Sie tragen die unmittelbaren Kosten der Rücksendung der Waren.",
              "Sie müssen für einen etwaigen Wertverlust der Waren nur aufkommen, wenn dieser Wertverlust auf einen zur Prüfung der Beschaffenheit, Eigenschaften und Funktionsweise der Waren nicht notwendigen Umgang mit ihnen zurückzuführen ist.",
            ]}
          />
        ),
      },
      {
        heading: "Muster-Widerrufsformular",
        body: (
          <Paragraphs
            items={[
              "(Wenn Sie den Vertrag widerrufen wollen, dann füllen Sie bitte dieses Formular aus und senden Sie es zurück.)",
              <FormLines
                key="lines"
                lines={[
                  `An ${sellerDe}:`,
                  "Hiermit widerrufe(n) ich/wir (*) den von mir/uns (*) abgeschlossenen Vertrag über den Kauf der folgenden Waren (*)",
                  "Bestellt am (*) / erhalten am (*)",
                  "Name des/der Verbraucher(s)",
                  "Anschrift des/der Verbraucher(s)",
                  "Unterschrift des/der Verbraucher(s) (nur bei Mitteilung auf Papier)",
                  "Datum",
                ]}
              />,
              "(*) Unzutreffendes streichen.",
            ]}
          />
        ),
      },
    ],
    pdf: "Muster-Widerrufsformular (PDF)",
    withdraw: "Vertrag widerrufen",
  },
  en: {
    title: "Right of withdrawal",
    intro:
      "Consumers have a fourteen-day right of withdrawal. A consumer is any natural person who enters into a legal transaction for purposes that are predominantly outside their trade, business or profession.",
    sections: [
      {
        heading: "Right of withdrawal",
        body: (
          <Paragraphs
            items={[
              "You have the right to withdraw from this contract within fourteen days without giving any reason.",
              "The withdrawal period will expire after fourteen days from the day on which you acquire, or a third party other than the carrier and indicated by you acquires, physical possession of the goods.",
              `To exercise the right of withdrawal, you must inform us (${sellerEn}) of your decision to withdraw from this contract by an unequivocal statement (e.g. a letter sent by post or an email). You may use the attached model withdrawal form, but it is not obligatory.`,
              <>
                You can also exercise your right of withdrawal online at{" "}
                <LegalLink href="/en/vertrag-widerrufen">{withdrawalUrl("en")}</LegalLink> (“Withdraw from contract”
                button in the footer of every page). If you use this online function, we will send you an
                acknowledgement of receipt on a durable medium (e.g. by email) without delay, stating the content of your
                withdrawal and the date and time it was received.
              </>,
              "To meet the withdrawal deadline, it is sufficient for you to send your communication concerning your exercise of the right of withdrawal before the withdrawal period has expired.",
            ]}
          />
        ),
      },
      {
        heading: "Effects of withdrawal",
        body: (
          <Paragraphs
            items={[
              "If you withdraw from this contract, we shall reimburse to you all payments received from you, including the costs of delivery (with the exception of the supplementary costs resulting from your choice of a type of delivery other than the least expensive type of standard delivery offered by us), without undue delay and in any event not later than fourteen days from the day on which we are informed about your decision to withdraw from this contract. We will carry out such reimbursement using the same means of payment as you used for the initial transaction, unless you have expressly agreed otherwise; in any event, you will not incur any fees as a result of such reimbursement.",
              "We may withhold reimbursement until we have received the goods back or you have supplied evidence of having sent back the goods, whichever is the earliest.",
              `You shall send back the goods or hand them over to us (${SELLER.name}, ${RETURN_ADDRESS.en}) without undue delay and in any event not later than fourteen days from the day on which you communicate your withdrawal from this contract to us. The deadline is met if you send back the goods before the period of fourteen days has expired.`,
              "You will have to bear the direct cost of returning the goods.",
              "You are only liable for any diminished value of the goods resulting from handling other than what is necessary to establish the nature, characteristics and functioning of the goods.",
            ]}
          />
        ),
      },
      {
        heading: "Model withdrawal form",
        body: (
          <Paragraphs
            items={[
              "(Complete and return this form only if you wish to withdraw from the contract.)",
              <FormLines
                key="lines"
                lines={[
                  `To ${sellerEn}:`,
                  "I/We (*) hereby give notice that I/We (*) withdraw from my/our (*) contract of sale of the following goods (*)",
                  "Ordered on (*) / received on (*)",
                  "Name of consumer(s)",
                  "Address of consumer(s)",
                  "Signature of consumer(s) (only if this form is notified on paper)",
                  "Date",
                ]}
              />,
              "(*) Delete as appropriate.",
            ]}
          />
        ),
      },
    ],
    pdf: "Model withdrawal form (PDF)",
    withdraw: "Withdraw from contract",
  },
};

export default async function WiderrufPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const lang = locale === "de" ? "de" : "en";
  const c = content[lang];

  return (
    <LegalPage eyebrow="Legal" title={c.title} intro={c.intro} sections={c.sections}>
      <div className="flex flex-wrap" style={{ gap: "16px" }}>
        <Link href={`/${lang}/vertrag-widerrufen`} className={`font-button ${legalLinkClass}`} style={legalButtonStyle}>
          {c.withdraw}
        </Link>
        <a href="/muster-widerrufsformular.pdf" download className={`font-button ${legalLinkClass}`} style={legalSecondaryButtonStyle}>
          {c.pdf}
        </a>
      </div>
    </LegalPage>
  );
}
