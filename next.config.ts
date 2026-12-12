import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

const withNextIntl = createNextIntlPlugin("./i18n/request.ts");

const nextConfig: NextConfig = {
  reactCompiler: true,
  // Files the checkout reads at runtime: the AGB/Widerruf PDFs attached to the
  // order confirmation.
  outputFileTracingIncludes: {
    "/api/checkout/capture": ["./lib/server/assets/**/*"],
  },
  // The corporate gifts page has its own address in each language.
  async redirects() {
    return [
      { source: "/de/corporate-gifts", destination: "/de/firmengeschenke", permanent: true },
      { source: "/en/firmengeschenke", destination: "/en/corporate-gifts", permanent: true },
    ];
  },
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "*.cdninstagram.com",
      },
      {
        protocol: "https",
        hostname: "scontent.cdninstagram.com",
      },
      {
        protocol: "https",
        hostname: "*.fbcdn.net",
      },
    ],
  },
};

export default withNextIntl(nextConfig);
