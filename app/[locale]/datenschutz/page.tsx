import LegalPage from "@/components/LegalPage";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  return locale === "de"
    ? { title: "Datenschutz | Adama Soaps", description: "Datenschutzerklärung – Adama GbR" }
    : { title: "Privacy Policy | Adama Soaps", description: "Privacy Policy – Adama GbR" };
}

const linkStyle = {
  color: "#FFFFFF",
  textDecoration: "underline",
  textUnderlineOffset: "4px",
};

const content = {
  de: {
    eyebrow: "Legal",
    title: "Datenschutzerklärung",
    sections: [
      {
        heading: "1. Verantwortliche Stelle",
        body: (
          <>
            Verantwortlich für die Datenverarbeitung auf dieser Website:<br /><br />
            Adama GbR<br />
            Denise Peter &amp; Yoav Manor<br />
            Holzstr. 11, 2.A, 80469 München<br />
            E-Mail:{" "}
            <a href="mailto:adamasoaps@gmail.com" className="transition-opacity duration-300 hover:opacity-70" style={linkStyle}>
              adamasoaps@gmail.com
            </a>
          </>
        ),
      },
      {
        heading: "2. Hosting – Vercel",
        body: (
          <>
            Diese Website wird gehostet von Vercel Inc., 340 Pine Street, Suite 701, San Francisco, CA 94104, USA.
            Beim Aufruf unserer Website verarbeitet Vercel automatisch technische Zugriffsdaten (Server-Logfiles),
            darunter IP-Adresse, Browsertyp, Betriebssystem, Referrer-URL sowie Datum und Uhrzeit des Zugriffs.<br /><br />
            Rechtsgrundlage ist Art. 6 Abs. 1 lit. f DSGVO (berechtigtes Interesse am sicheren Betrieb der Website).
            Mit Vercel wurde ein Auftragsverarbeitungsvertrag gemäß Art. 28 DSGVO geschlossen.
            Die Datenübertragung in die USA erfolgt auf Grundlage des EU-US Data Privacy Framework (Art. 45 DSGVO).
            Weitere Informationen: {" "}
            <a href="https://vercel.com/legal/privacy-policy" target="_blank" rel="noopener noreferrer" className="transition-opacity duration-300 hover:opacity-70" style={linkStyle}>
              vercel.com/legal/privacy-policy
            </a>
          </>
        ),
      },
      {
        heading: "3. Bestelldaten",
        body: (
          <>
            Bei einer Bestellung erheben wir folgende personenbezogene Daten: Name, Lieferanschrift, E-Mail-Adresse
            sowie Zahlungsdaten. Diese Daten werden ausschließlich zur Abwicklung des Kaufvertrags verarbeitet
            (Art. 6 Abs. 1 lit. b DSGVO).<br /><br />
            Steuer- und handelsrechtlich relevante Daten (z. B. Rechnungen) werden gemäß §§ 147 AO, 257 HGB
            für 10 Jahre aufbewahrt. Sonstige bestellbezogene Daten werden nach vollständiger Abwicklung gelöscht,
            sofern keine gesetzliche Aufbewahrungspflicht besteht.<br /><br />
            Ihre Bestelldaten erhalten wir von PayPal, nachdem Sie dort Zahlungsart und Lieferadresse gewählt haben.
            Rechnungen und Bestellbestätigungen senden wir Ihnen per E-Mail (siehe „E-Mail-Versand“). Für die
            fortlaufende Vergabe der Rechnungsnummern speichern wir die Rechnungsnummer und die PayPal-Bestellkennung
            (ohne Namen, Adressen oder E-Mail-Adressen) bei Upstash, Inc., USA, auf Servern in Frankfurt am Main.
            Mit dem Anbieter besteht ein Vertrag zur Auftragsverarbeitung nach Art. 28 DSGVO.
          </>
        ),
      },
      {
        heading: "4. Microsoft Clarity (Analyse)",
        body: (
          <>
            Mit Ihrer Einwilligung nutzen wir Microsoft Clarity, einen Analysedienst der Microsoft Corporation,
            One Microsoft Way, Redmond, WA 98052, USA. Clarity erfasst Mausbewegungen, Klicks, Scrollverhalten
            und erstellt Sitzungsaufzeichnungen sowie Heatmaps, um die Bedienbarkeit der Website zu verbessern.<br /><br />
            Rechtsgrundlage ist Art. 6 Abs. 1 lit. a DSGVO (Einwilligung) in Verbindung mit § 25 Abs. 1 TDDDG.
            Clarity wird erst geladen, nachdem Sie Ihre Einwilligung über den Cookie-Banner erteilt haben.
            Ihre Einwilligung können Sie jederzeit widerrufen, indem Sie den Browserspeicher (localStorage) löschen.<br /><br />
            Mit Microsoft wurde ein Auftragsverarbeitungsvertrag gemäß Art. 28 DSGVO geschlossen.
            Die Datenübertragung in die USA erfolgt auf Grundlage des EU-US Data Privacy Framework (Art. 45 DSGVO).
            Weitere Informationen:{" "}
            <a href="https://privacy.microsoft.com/de-de/privacystatement" target="_blank" rel="noopener noreferrer" className="transition-opacity duration-300 hover:opacity-70" style={linkStyle}>
              Microsoft Datenschutzerklärung
            </a>
          </>
        ),
      },
      {
        heading: "5. PayPal",
        body: (
          <>
            Für die Zahlungsabwicklung setzen wir PayPal (Europe) S.à r.l. et Cie, S.C.A., 22-24 Boulevard Royal,
            L-2449 Luxemburg ein. Wenn Sie PayPal als Zahlungsmethode wählen, werden die zur Abwicklung notwendigen
            Daten (Name, Adresse, Bestelldaten) an PayPal übermittelt. Auf der Warenkorbseite laden wir dazu die
            PayPal-Schaltflächen direkt von PayPal; dabei verarbeitet PayPal Ihre IP-Adresse und kann zur
            Betrugsprävention Cookies setzen.<br /><br />
            PayPal verarbeitet diese Daten als eigenständig Verantwortlicher im Sinne der DSGVO.
            Rechtsgrundlage für die Übermittlung ist Art. 6 Abs. 1 lit. b DSGVO (Vertragserfüllung).
            Weitere Informationen:{" "}
            <a href="https://www.paypal.com/de/webapps/mpp/ua/privacy-full" target="_blank" rel="noopener noreferrer" className="transition-opacity duration-300 hover:opacity-70" style={linkStyle}>
              PayPal Datenschutzerklärung
            </a>
          </>
        ),
      },
      {
        heading: "6. Kontakt per E-Mail",
        body: "Wenn Sie uns per E-Mail kontaktieren, speichern wir Ihre Angaben zur Bearbeitung Ihrer Anfrage. Diese Daten werden nicht ohne Ihre Einwilligung weitergegeben und nach Abschluss der Anfrage gelöscht, sofern keine Aufbewahrungspflicht besteht. Rechtsgrundlage ist Art. 6 Abs. 1 lit. f DSGVO.",
      },
      {
        heading: "7. Online-Widerruf",
        body: "Wenn Sie über die Funktion „Vertrag widerrufen“ einen Widerruf erklären, verarbeiten wir Ihren Namen, Ihre E-Mail-Adresse, Angaben zur Bestellung und den Zeitpunkt des Eingangs, um den Widerruf zu bearbeiten und Ihnen die gesetzlich vorgeschriebene Eingangsbestätigung zu senden. Rechtsgrundlage ist Art. 6 Abs. 1 lit. c DSGVO (rechtliche Verpflichtung, § 356a BGB) sowie Art. 6 Abs. 1 lit. b DSGVO. Die Daten speichern wir, solange dies für die Abwicklung und gesetzliche Aufbewahrungspflichten erforderlich ist.",
      },
      {
        heading: "8. E-Mail-Versand",
        body: (
          <>
            Für den Versand von Eingangs- und Bestellbestätigungen nutzen wir Resend, Inc., USA. Dabei werden Ihr
            Name, Ihre E-Mail-Adresse und der Inhalt der Nachricht bei Resend verarbeitet. Mit dem Anbieter besteht
            ein Vertrag zur Auftragsverarbeitung nach Art. 28 DSGVO. Die Datenübertragung in die USA erfolgt auf
            Grundlage des EU-US Data Privacy Framework (Art. 45 DSGVO) sowie ergänzend der EU-Standardvertragsklauseln.
            Rechtsgrundlage ist Art. 6 Abs. 1 lit. b und c DSGVO. Weitere Informationen:{" "}
            <a href="https://resend.com/legal/privacy-policy" target="_blank" rel="noopener noreferrer" className="transition-opacity duration-300 hover:opacity-70" style={linkStyle}>
              Resend Datenschutzerklärung
            </a>
          </>
        ),
      },
      {
        heading: "9. Ihre Rechte",
        body: (
          <>
            Sie haben das Recht auf:<br /><br />
            – Auskunft (Art. 15 DSGVO)<br />
            – Berichtigung (Art. 16 DSGVO)<br />
            – Löschung (Art. 17 DSGVO)<br />
            – Einschränkung der Verarbeitung (Art. 18 DSGVO)<br />
            – Datenübertragbarkeit (Art. 20 DSGVO)<br />
            – Widerspruch (Art. 21 DSGVO)<br />
            – Widerruf einer erteilten Einwilligung (Art. 7 Abs. 3 DSGVO)<br /><br />
            Wenden Sie sich dazu an:{" "}
            <a href="mailto:adamasoaps@gmail.com" className="transition-opacity duration-300 hover:opacity-70" style={linkStyle}>
              adamasoaps@gmail.com
            </a>
            <br /><br />
            Sie haben außerdem das Recht, sich bei der zuständigen Aufsichtsbehörde zu beschweren:<br />
            Bayerisches Landesamt für Datenschutzaufsicht (BayLDA), Promenade 27, 91522 Ansbach,{" "}
            <a href="https://www.lda.bayern.de" target="_blank" rel="noopener noreferrer" className="transition-opacity duration-300 hover:opacity-70" style={linkStyle}>
              www.lda.bayern.de
            </a>
          </>
        ),
      },
      {
        heading: "10. Aktualität",
        body: "Diese Datenschutzerklärung hat den Stand Dezember 2026 und kann bei Änderungen unseres Angebots aktualisiert werden.",
      },
    ],
  },
  en: {
    eyebrow: "Legal",
    title: "Privacy Policy",
    sections: [
      {
        heading: "1. Data Controller",
        body: (
          <>
            The controller responsible for data processing on this website:<br /><br />
            Adama GbR<br />
            Denise Peter &amp; Yoav Manor<br />
            Holzstr. 11, 2.A, 80469 Munich, Germany<br />
            Email:{" "}
            <a href="mailto:adamasoaps@gmail.com" className="transition-opacity duration-300 hover:opacity-70" style={linkStyle}>
              adamasoaps@gmail.com
            </a>
          </>
        ),
      },
      {
        heading: "2. Hosting – Vercel",
        body: (
          <>
            This website is hosted by Vercel Inc., 340 Pine Street, Suite 701, San Francisco, CA 94104, USA.
            When you visit our website, Vercel automatically processes technical access data (server log files),
            including IP address, browser type, operating system, referrer URL, and the date and time of access.<br /><br />
            The legal basis is Art. 6(1)(f) GDPR (legitimate interest in the secure operation of the website).
            A data processing agreement pursuant to Art. 28 GDPR has been concluded with Vercel.
            Data transfer to the USA is based on the EU-US Data Privacy Framework (Art. 45 GDPR).
            More information:{" "}
            <a href="https://vercel.com/legal/privacy-policy" target="_blank" rel="noopener noreferrer" className="transition-opacity duration-300 hover:opacity-70" style={linkStyle}>
              vercel.com/legal/privacy-policy
            </a>
          </>
        ),
      },
      {
        heading: "3. Order data",
        body: (
          <>
            When you place an order, we collect the following personal data: name, delivery address, email address,
            and payment details. This data is processed exclusively to fulfil the purchase contract
            (Art. 6(1)(b) GDPR).<br /><br />
            Data required by tax and commercial law (e.g. invoices) is retained for 10 years in accordance with
            §§ 147 AO, 257 HGB. Other order-related data is deleted after full completion of the transaction,
            unless a statutory retention obligation applies.<br /><br />
            We receive your order data from PayPal after you have chosen your payment method and delivery address
            there. We send invoices and order confirmations by email (see “Sending emails”). To number invoices
            consecutively, we store the invoice number and the PayPal order ID (without names, addresses or email
            addresses) with Upstash, Inc., USA, on servers in Frankfurt am Main. A data processing agreement
            pursuant to Art. 28 GDPR has been concluded with the provider.
          </>
        ),
      },
      {
        heading: "4. Microsoft Clarity (Analytics)",
        body: (
          <>
            With your consent, we use Microsoft Clarity, an analytics service provided by Microsoft Corporation,
            One Microsoft Way, Redmond, WA 98052, USA. Clarity records mouse movements, clicks, scrolling behaviour,
            and creates session recordings and heatmaps to help us improve the usability of our website.<br /><br />
            The legal basis is Art. 6(1)(a) GDPR (consent) in conjunction with § 25(1) TDDDG.
            Clarity is only loaded after you have given your consent via the cookie banner.
            You may withdraw your consent at any time by clearing your browser&apos;s local storage.<br /><br />
            A data processing agreement pursuant to Art. 28 GDPR has been concluded with Microsoft.
            Data transfer to the USA is based on the EU-US Data Privacy Framework (Art. 45 GDPR).
            More information:{" "}
            <a href="https://privacy.microsoft.com/en-us/privacystatement" target="_blank" rel="noopener noreferrer" className="transition-opacity duration-300 hover:opacity-70" style={linkStyle}>
              Microsoft Privacy Statement
            </a>
          </>
        ),
      },
      {
        heading: "5. PayPal",
        body: (
          <>
            We use PayPal (Europe) S.à r.l. et Cie, S.C.A., 22-24 Boulevard Royal, L-2449 Luxembourg for payment
            processing. When you select PayPal as your payment method, the data required to process the transaction
            (name, address, order data) is transmitted to PayPal. On the cart page we load the PayPal buttons
            directly from PayPal; PayPal processes your IP address and may set cookies for fraud prevention.<br /><br />
            PayPal processes this data as an independent controller under GDPR.
            The legal basis for the transfer is Art. 6(1)(b) GDPR (performance of a contract).
            More information:{" "}
            <a href="https://www.paypal.com/webapps/mpp/ua/privacy-full" target="_blank" rel="noopener noreferrer" className="transition-opacity duration-300 hover:opacity-70" style={linkStyle}>
              PayPal Privacy Policy
            </a>
          </>
        ),
      },
      {
        heading: "6. Contact by email",
        body: "If you contact us by email, we store your details to process your enquiry. This data will not be passed on without your consent and will be deleted once the enquiry is resolved, unless a retention obligation applies. The legal basis is Art. 6(1)(f) GDPR.",
      },
      {
        heading: "7. Online withdrawal",
        body: "If you declare a withdrawal using the “Withdraw from contract” function, we process your name, your email address, details of your order and the time of receipt in order to handle the withdrawal and send you the legally required acknowledgement of receipt. The legal basis is Art. 6(1)(c) GDPR (legal obligation, § 356a BGB) and Art. 6(1)(b) GDPR. We store the data for as long as is necessary for processing and to meet statutory retention obligations.",
      },
      {
        heading: "8. Sending emails",
        body: (
          <>
            We use Resend, Inc., USA, to send acknowledgements of receipt and order confirmations. Your name, email
            address and the content of the message are processed by Resend. A data processing agreement pursuant to
            Art. 28 GDPR has been concluded with the provider. Data transfer to the USA is based on the EU-US Data
            Privacy Framework (Art. 45 GDPR) and, in addition, the EU Standard Contractual Clauses.
            The legal basis is Art. 6(1)(b) and (c) GDPR. More information:{" "}
            <a href="https://resend.com/legal/privacy-policy" target="_blank" rel="noopener noreferrer" className="transition-opacity duration-300 hover:opacity-70" style={linkStyle}>
              Resend Privacy Policy
            </a>
          </>
        ),
      },
      {
        heading: "9. Your rights",
        body: (
          <>
            You have the right to:<br /><br />
            – Access your data (Art. 15 GDPR)<br />
            – Rectification of inaccurate data (Art. 16 GDPR)<br />
            – Erasure of your data (Art. 17 GDPR)<br />
            – Restriction of processing (Art. 18 GDPR)<br />
            – Data portability (Art. 20 GDPR)<br />
            – Object to processing (Art. 21 GDPR)<br />
            – Withdraw consent at any time (Art. 7(3) GDPR)<br /><br />
            To exercise your rights, contact:{" "}
            <a href="mailto:adamasoaps@gmail.com" className="transition-opacity duration-300 hover:opacity-70" style={linkStyle}>
              adamasoaps@gmail.com
            </a>
            <br /><br />
            You also have the right to lodge a complaint with the competent supervisory authority:<br />
            Bayerisches Landesamt für Datenschutzaufsicht (BayLDA), Promenade 27, 91522 Ansbach, Germany,{" "}
            <a href="https://www.lda.bayern.de" target="_blank" rel="noopener noreferrer" className="transition-opacity duration-300 hover:opacity-70" style={linkStyle}>
              www.lda.bayern.de
            </a>
          </>
        ),
      },
      {
        heading: "10. Last updated",
        body: "This privacy policy was last updated in December 2026 and may be revised as our services evolve.",
      },
    ],
  },
};

export default async function DatenschutzPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const c = locale === "de" ? content.de : content.en;

  return <LegalPage eyebrow={c.eyebrow} title={c.title} sections={c.sections} />;
}
