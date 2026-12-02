import type { Metadata, Viewport } from "next";
import Providers from "./providers";
import { SITE_URL, DEFAULT_SEO } from "@/lib/seo";
import "@/index.css";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "KE Kingdom Digital Heritage - Preserving Kalabari Culture",
    template: "%s",
  },
  description:
    "Discover 1200+ years of Kalabari heritage. Explore Ke Kingdom history, culture, traditions, elder stories, gallery, and connect with the global diaspora community.",
  keywords: DEFAULT_SEO.keywords.split(",").map((k) => k.trim()),
  authors: [{ name: "Cyber Elias Academy" }],
  creator: "Cyber Elias Academy",
  publisher: "Cyber Elias Academy",
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true },
  },
  alternates: {
    canonical: SITE_URL,
    types: { "application/rss+xml": `${SITE_URL}/sitemap.xml` },
  },
  manifest: "/manifest.json",
  icons: {
    icon: [{ url: "/images/keicon.png", type: "image/png" }, { url: "/favicon.ico" }],
    apple: "/images/keicon.png",
  },
  openGraph: {
    type: "website",
    siteName: "KE Kingdom Digital Heritage",
    locale: "en_US",
    url: SITE_URL,
    title: "KE Kingdom Digital Heritage - Preserving Kalabari Culture",
    description:
      "Discover 1200+ years of Kalabari heritage. Explore Ke Kingdom history, culture, traditions, elder stories, gallery, and connect with the global diaspora.",
    images: [
      {
        url: "/images/keicon.png",
        width: 512,
        height: 512,
        alt: "KE Kingdom Digital Heritage",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    site: "@keKingdom",
    creator: "@keKingdom",
    title: "KE Kingdom Digital Heritage - Preserving Kalabari Culture",
    description:
      "Discover 1200+ years of Kalabari heritage. Explore Ke Kingdom history, culture, traditions, elder stories, gallery, and connect with the global diaspora.",
    images: ["/images/keicon.png"],
  },
  other: {
    "geo.region": "NG-Rivers",
    "geo.placename": "Ke Kingdom",
    "geo.position": "4.6833;6.7667",
    ICBM: "4.6833, 6.7667",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#c8882a",
};

const SITE_JSON_LD = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  name: "KE Kingdom Digital Heritage",
  description: "Preserving Kalabari culture and connecting the Ke Kingdom community worldwide",
  url: `${SITE_URL}/`,
  potentialAction: {
    "@type": "SearchAction",
    target: `${SITE_URL}/search?q={search_term_string}`,
    "query-input": "required name=search_term_string",
  },
  publisher: {
    "@type": "Organization",
    name: "Cyber Elias Academy",
    logo: { "@type": "ImageObject", url: `${SITE_URL}/images/techpros.png` },
  },
  sameAs: [
    "https://facebook.com/keKingdom",
    "https://twitter.com/keKingdom",
    "https://instagram.com/keKingdom",
    "https://youtube.com/keKingdom",
  ],
};

const ORGANIZATION_JSON_LD = {
  "@context": "https://schema.org",
  "@type": "Organization",
  name: "KE Kingdom Digital Heritage",
  description: "Preserving Kalabari culture and connecting the Ke Kingdom community worldwide",
  url: SITE_URL,
  logo: `${SITE_URL}/images/keicon.png`,
  image: `${SITE_URL}/images/keicon.png`,
  founder: { "@type": "Organization", name: "Cyber Elias Academy" },
  address: {
    "@type": "PostalAddress",
    addressLocality: "Ke Kingdom",
    addressRegion: "Rivers State",
    addressCountry: "Nigeria",
  },
  contactPoint: {
    "@type": "ContactPoint",
    email: "info@keKingdom.com.ng",
    contactType: "customer service",
    areaServed: "NG",
    availableLanguage: ["English"],
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <Providers>{children}</Providers>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(SITE_JSON_LD) }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(ORGANIZATION_JSON_LD) }}
        />
      </body>
    </html>
  );
}
