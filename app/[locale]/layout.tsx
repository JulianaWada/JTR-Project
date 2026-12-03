import type { Metadata, Viewport } from "next";
import { notFound } from "next/navigation";
import { preload } from "react-dom";
import { NextIntlClientProvider, hasLocale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { isRtl, routing } from "@/i18n/routing";
import { siteConfig } from "@/content/site";
import { Providers } from "@/components/layout/Providers";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { LocaleSuggestion } from "@/components/layout/LocaleSuggestion";
import { ChatLauncher } from "@/components/assistant/ChatLauncher";
import { CookieConsent } from "@/components/layout/CookieConsent";
import { cn } from "@/lib/cn";
import { bodyFont, headingFont } from "@/lib/fonts";
import "../globals.css";

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export const viewport: Viewport = {
  // The site opens in day (light) mode for everyone, so the browser bar matches it.
  themeColor: "#f5f7fa",
};

export async function generateMetadata({ params }: LayoutProps<"/[locale]">): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "meta" });
  return {
    metadataBase: new URL(siteConfig.url),
    title: { default: t("defaultTitle"), template: t("titleTemplate") },
    description: t("description"),
    applicationName: t("siteName"),
    formatDetection: { telephone: false },
    // Google Search Console ownership check (HTML tag method).
    verification: { google: "vjDiGvnlqmnsFMhxZDnGIiI62P7uthL1T5dWG1Ogla0" },
  };
}

export default async function LocaleLayout({ children, params }: LayoutProps<"/[locale]">) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);
  if (isRtl(locale)) {
    // The fonts for Arabic headings and body text, so the first Arabic paint uses them.
    for (const file of ["readex-pro-arabic", "ibm-plex-sans-arabic-400"]) {
      preload(`/fonts/${file}.woff2`, { as: "font", type: "font/woff2", crossOrigin: "anonymous" });
    }
  }
  const t = await getTranslations("a11y");
  const meta = await getTranslations("meta");

  const organizationJsonLd = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: siteConfig.legalName,
    alternateName: [siteConfig.name, siteConfig.shortName],
    url: siteConfig.url,
    logo: `${siteConfig.url}/brand/jtr-emblem.png`,
    description: meta("description"),
    email: siteConfig.contact.email,
    address: {
      "@type": "PostalAddress",
      addressLocality: siteConfig.headquarters.city,
      addressRegion: siteConfig.headquarters.region,
      addressCountry: siteConfig.headquarters.countryCode,
    },
    areaServed: "Worldwide",
    knowsLanguage: routing.locales,
    sameAs: siteConfig.social.map((s) => s.href),
  };

  return (
    <html
      lang={locale}
      dir={isRtl(locale) ? "rtl" : "ltr"}
      suppressHydrationWarning
      className={cn(headingFont.variable, bodyFont.variable, "antialiased")}
    >
      <body className="flex min-h-screen flex-col">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationJsonLd).replace(/</g, "\\u003c") }}
        />
        <a
          href="#main"
          className="sr-only z-[60] rounded-full bg-primary px-4 py-2 font-semibold text-primary-ink focus:not-sr-only focus:fixed focus:start-4 focus:top-4"
        >
          {t("skipToContent")}
        </a>
        <NextIntlClientProvider>
          <Providers>
            <LocaleSuggestion />
            <Header />
            <main id="main" tabIndex={-1} className="flex-1 focus:outline-none">
              {children}
            </main>
            <Footer />
            <ChatLauncher />
            <CookieConsent />
          </Providers>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
