import type { JSX } from "react";
import { HOME_DESCRIPTION, HOME_TOWNS } from "@/lib/seo/home";
import { SITE_URL, absoluteUrl } from "@/lib/site";

const BUSINESS_ID = `${SITE_URL}/#business`;
const FOUNDER_ID = `${SITE_URL}/#alejandro`;

export function HomeJsonLd(): JSX.Element {
  const data = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "ProfessionalService",
        "@id": BUSINESS_ID,
        name: "zaz",
        url: SITE_URL,
        image: absoluteUrl("/images/founder/alejandro.jpeg"),
        description: HOME_DESCRIPTION,
        areaServed: [
          { "@type": "AdministrativeArea", name: "Oriente Antioqueño" },
          { "@type": "AdministrativeArea", name: "Antioquia" },
          ...HOME_TOWNS.map((name) => ({ "@type": "City", name })),
        ],
        address: {
          "@type": "PostalAddress",
          addressRegion: "Antioquia",
          addressCountry: "CO",
        },
        founder: { "@id": FOUNDER_ID },
        knowsLanguage: ["es-CO", "en"],
      },
      {
        "@type": "Person",
        "@id": FOUNDER_ID,
        name: "Alejandro Gómez Orozco",
        jobTitle: "Fundador",
        worksFor: { "@id": BUSINESS_ID },
        image: absoluteUrl("/images/founder/alejandro.jpeg"),
        url: `${SITE_URL}/#founder`,
      },
    ],
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }}
    />
  );
}
