import LegalPage, { LegalLink } from "@/components/LegalPage";
import WithdrawalForm from "@/components/WithdrawalForm";
import { asLocale } from "@/lib/legal";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  return locale === "de"
    ? { title: "Vertrag widerrufen | Adama Soaps", description: "Kaufvertrag online widerrufen – Adama GbR" }
    : { title: "Withdraw from contract | Adama Soaps", description: "Withdraw from your purchase contract online – Adama GbR" };
}

// Online withdrawal function required by § 356a BGB: no login, reachable from
// every page (footer), two steps with a separate "Widerruf bestätigen" button.

const content = {
  de: {
    title: "Vertrag widerrufen",
    intro: "Hier können Sie Ihren Kaufvertrag mit uns online widerrufen. Bitte geben Sie die folgenden Angaben ein.",
    info: (
      <>
        Einzelheiten zu Ihrem Widerrufsrecht finden Sie in unserer{" "}
        <LegalLink href="/de/widerruf">Widerrufsbelehrung</LegalLink>.
      </>
    ),
  },
  en: {
    title: "Withdraw from contract",
    intro: "You can withdraw from your purchase contract with us online here. Please enter the following details.",
    info: (
      <>
        Details of your right of withdrawal are in our{" "}
        <LegalLink href="/en/widerruf">withdrawal information</LegalLink>.
      </>
    ),
  },
};

export default async function VertragWiderrufenPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const lang = asLocale(locale);
  const c = content[lang];

  return (
    <LegalPage
      eyebrow="Legal"
      title={c.title}
      intro={
        <>
          <p className="mb-4">{c.intro}</p>
          <p>{c.info}</p>
        </>
      }
    >
      <WithdrawalForm locale={lang} />
    </LegalPage>
  );
}
