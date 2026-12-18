import CorporateGiftsPage, { corporateGiftsMetadata } from "@/components/corporate/CorporateGiftsPage";

// English address of the corporate gifts page. /de/corporate-gifts redirects to the
// German address (next.config.ts), so the language picker works.

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props) {
  return corporateGiftsMetadata((await params).locale);
}

export default async function Page({ params }: Props) {
  return <CorporateGiftsPage locale={(await params).locale} />;
}
