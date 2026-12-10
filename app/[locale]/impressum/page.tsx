import LegalPage from "@/components/LegalPage";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  return locale === "de"
    ? { title: "Impressum | Adama Soaps", description: "Impressum – Adama GbR" }
    : { title: "Legal Notice | Adama Soaps", description: "Legal Notice – Adama GbR" };
}

const linkStyle = {
  color: "#FFFFFF",
  textDecoration: "underline",
  textUnderlineOffset: "4px",
};

const content = {
  de: {
    eyebrow: "Legal",
    title: "Impressum",
    sections: [
      {
        heading: "Angaben gemäß § 5 DDG",
        body: (
          <>
            Adama GbR<br />
            Denise Peter &amp; Yoav Manor<br />
            Holzstr. 11, 2.A<br />
            80469 München<br />
            Deutschland
          </>
        ),
      },
      {
        heading: "Kontakt",
        body: (
          <>
            E-Mail:{" "}
            <a href="mailto:adamasoaps@gmail.com" className="transition-opacity duration-300 hover:opacity-70" style={linkStyle}>
              adamasoaps@gmail.com
            </a>
          </>
        ),
      },
      {
        heading: "Umsatzsteuer",
        body: "Adama GbR ist als Kleinunternehmen gemäß § 19 UStG von der Umsatzsteuer befreit. Es wird daher keine Umsatzsteuer ausgewiesen.",
      },
      {
        heading: "Verantwortlich für den Inhalt (§ 18 Abs. 2 MStV)",
        body: (
          <>
            Denise Peter &amp; Yoav Manor<br />
            Holzstr. 11, 2.A<br />
            80469 München
          </>
        ),
      },
      {
        heading: "Verbraucherstreitbeilegung",
        body: "Wir sind nicht bereit und nicht verpflichtet, an Streitbeilegungsverfahren vor einer Verbraucherschlichtungsstelle teilzunehmen.",
      },
      {
        heading: "Haftung für Inhalte",
        body: "Als Diensteanbieter sind wir gemäß § 7 Abs. 1 DDG für eigene Inhalte auf diesen Seiten nach den allgemeinen Gesetzen verantwortlich. Nach §§ 8 bis 10 DDG sind wir als Diensteanbieter jedoch nicht verpflichtet, übermittelte oder gespeicherte fremde Informationen zu überwachen oder nach Umständen zu forschen, die auf eine rechtswidrige Tätigkeit hinweisen.",
      },
    ],
  },
  en: {
    eyebrow: "Legal",
    title: "Legal Notice",
    sections: [
      {
        heading: "Information pursuant to § 5 DDG",
        body: (
          <>
            Adama GbR<br />
            Denise Peter &amp; Yoav Manor<br />
            Holzstr. 11, 2.A<br />
            80469 Munich<br />
            Germany
          </>
        ),
      },
      {
        heading: "Contact",
        body: (
          <>
            Email:{" "}
            <a href="mailto:adamasoaps@gmail.com" className="transition-opacity duration-300 hover:opacity-70" style={linkStyle}>
              adamasoaps@gmail.com
            </a>
          </>
        ),
      },
      {
        heading: "VAT",
        body: "Adama GbR is exempt from VAT as a small business pursuant to § 19 UStG. No VAT is charged.",
      },
      {
        heading: "Responsible for content (§ 18 para. 2 MStV)",
        body: (
          <>
            Denise Peter &amp; Yoav Manor<br />
            Holzstr. 11, 2.A<br />
            80469 Munich
          </>
        ),
      },
      {
        heading: "Consumer dispute resolution",
        body: "We are not willing or obliged to participate in dispute resolution proceedings before a consumer arbitration board.",
      },
      {
        heading: "Liability for content",
        body: "As a service provider, we are responsible for our own content on these pages pursuant to § 7 para. 1 DDG. However, pursuant to §§ 8 to 10 DDG, we are not obliged to monitor transmitted or stored third-party information or to investigate circumstances that indicate illegal activity.",
      },
    ],
  },
};

export default async function ImpressumPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const c = locale === "de" ? content.de : content.en;

  return <LegalPage eyebrow={c.eyebrow} title={c.title} sections={c.sections} />;
}
