/**
 * Page metadata is now rendered on the server (src/lib/seo.ts + the
 * `metadata` export of each Next.js route). This component stays as a no-op
 * so page code keeps working unchanged. The structured data payloads it
 * used to inject are exported from src/lib/seo.ts and rendered in the root
 * layout.
 */

export const JSON_LD = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  name: "KE Kingdom Digital Heritage",
  description: "Preserving Kalabari culture and connecting the Ke Kingdom community worldwide",
  url: "https://ke.freegameplay.site/",
  potentialAction: {
    "@type": "SearchAction",
    target: "https://ke.freegameplay.site/search?q={search_term_string}",
    "query-input": "required name=search_term_string",
  },
  publisher: {
    "@type": "Organization",
    name: "Cyber Elias Academy",
    logo: {
      "@type": "ImageObject",
      url: "https://ke.freegameplay.site/images/techpros.png",
    },
  },
  sameAs: [
    "https://facebook.com/keKingdom",
    "https://twitter.com/keKingdom",
    "https://instagram.com/keKingdom",
    "https://youtube.com/keKingdom",
  ],
};

export const ORGANIZATION_SCHEMA = {
  "@context": "https://schema.org",
  "@type": "Organization",
  name: "KE Kingdom",
  description: "Digital heritage platform for the Kalabari community",
  url: "https://ke.freegameplay.site/",
  logo: "https://ke.freegameplay.site/images/techpros.png",
  contactPoint: {
    "@type": "ContactPoint",
    email: "info@keKingdom.com.ng",
    contactType: "customer service",
    areaServed: "NG",
    availableLanguage: ["English"],
  },
  address: {
    "@type": "PostalAddress",
    addressLocality: "Degema",
    addressRegion: "Rivers",
    addressCountry: "NG",
  },
  sameAs: [
    "https://facebook.com/keKingdom",
    "https://twitter.com/keKingdom",
    "https://instagram.com/keKingdom",
  ],
};

export { DEFAULT_SEO } from "@/lib/seo";

export default function SEO(_props: Record<string, unknown>) {
  return null;
}
