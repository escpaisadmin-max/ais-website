import { events } from "./events.js";
import { faqText } from "./faq.js";
import { divisionFor, isoDate, libraries } from "../lib/publications.js";
import { webEditionFor } from "./webEditions/index.js";

export const siteOrigin = "https://www.escpais.com";
const siteName = "ESCP Alternative Investment Society";
// Bump ?v= whenever the card changes, so WhatsApp, LinkedIn and browsers fetch the new image (source: scripts/social-preview/card.html).
const image = `${siteOrigin}/social-preview.jpg?v=2026-11-28`;
const defaultImage = { url: image, type: "image/jpeg", width: 1200, height: 630, alt: "ESCP Alternative Investment Society, over the City of London skyline" };

const sections = [
  ["/", "AIS | ESCP Alternative Investment Society", "Student society at ESCP for alternative investments: six research divisions, 40+ publications, and selective entry, with 1% to 4% of applicants receiving an offer."],
  ["/newsletters", "Newsletters", "Market trends, investment insights, and industry case studies across alternative assets from ESCP's Alternative Investment Society."],
  ["/presentations", "Publications & Educational Resources", "Educational resources, technical guides, and industry deep dives covering private equity, venture capital, hedge funds, and real estate."],
  ["/founder-report", "Founder Report", "Data-driven reports on ESCP's founders, startups, and investor ecosystem from the Alternative Investment Society."],
  ["/events", "Events", "Explore AIS speaker events, workshops, and industry discussions with finance professionals."],
  ["/about", "About & Team", "Meet the people and six investment divisions behind ESCP's Alternative Investment Society, and learn how we recruit our analysts."],
  ["/contact", "Contact", "Contact AIS about partnerships, membership, guest speakers, and events at ESCP's Alternative Investment Society."],
  ["/privacy-policy", "Privacy Policy", "Read the privacy information for the ESCP Alternative Investment Society website and find our contact details."],
  ["/impressum", "Legal Notice", "Website operator and contact information for ESCP Alternative Investment Society."],
];

const kindDescriptions = {
  presentations: "an educational presentation",
  newsletters: "a newsletter",
  founderReports: "a Founder Report",
};

// The same PDF published in two libraries gets one canonical page (the first library).
const titleKey = (title) => title.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
function duplicateOf(libraryKey, item) {
  const order = Object.keys(libraries);
  for (const other of order.slice(0, order.indexOf(libraryKey))) {
    const match = libraries[other].items.find((candidate) => titleKey(candidate.title) === titleKey(item.title));
    if (match) return `${libraries[other].route}/${encodeURIComponent(match.id)}`;
  }
  return null;
}

const publicationPages = (libraryKey) => libraries[libraryKey].items.map((item) => {
  const division = divisionFor(item);
  const team = division && libraryKey !== "founderReports" ? ` by the ${division.name} team` : "";
  const edition = webEditionFor(item.id);
  const page = {
    path: `${libraries[libraryKey].route}/${encodeURIComponent(item.id)}`,
    canonicalPath: duplicateOf(libraryKey, item),
    title: `${item.title} | AIS`,
    description: item.description || `${item.title}: ${kindDescriptions[libraryKey]}${team} of ${siteName}, with a full text version and PDF.`,
    type: "article",
    publication: { libraryKey, item },
  };
  if (edition?.library === libraryKey) {
    Object.assign(page, {
      title: edition.seo.title,
      description: edition.seo.description,
      image: { url: `${siteOrigin}${edition.seo.ogImage}`, type: "image/jpeg", width: 1200, height: 630, alt: edition.seo.ogImageAlt },
      // A cover image is preloaded by React itself (fetchPriority="high"), so only the hero needs it here.
      preloadImage: edition.cover ? null : edition.heroImage?.src,
      preloadMedia: "(min-width: 1024px)",
      lastmod: edition.dateModified,
      edition,
    });
  }
  return page;
});

export const sitePages = [
  ...sections.map(([path, title, description]) => ({
    path,
    title: path === "/" ? title : `${title} | AIS`,
    description,
    type: "website",
  })),
  ...publicationPages("presentations"),
  ...publicationPages("newsletters"),
  ...publicationPages("founderReports"),
  ...events.map((event) => ({
    path: `/events/${encodeURIComponent(event.slug)}`,
    title: `${event.title} | AIS`,
    description: event.description || event.title,
    type: "website",
  })),
];

const organization = {
  "@type": "Organization",
  "@id": `${siteOrigin}/#organization`,
  name: siteName,
  alternateName: ["AIS", "ESCP AIS"],
  url: `${siteOrigin}/`,
  logo: { "@type": "ImageObject", url: `${siteOrigin}/ais-logo-512.png`, width: 512, height: 512 },
  description: "Selective student society at ESCP Business School focused on alternative investments: private equity, venture capital, hedge funds, real estate, private credit and infrastructure. Historically between 1% and 4% of applicants receive an offer.",
  parentOrganization: { "@type": "CollegeOrUniversity", name: "ESCP Business School", url: "https://escp.eu/" },
  sameAs: ["https://www.linkedin.com/company/escpais/", "https://campuslife.escp.eu/ldnrealestate/home/"],
};

const faqSchema = () => ({
  "@context": "https://schema.org",
  "@type": "FAQPage",
  "@id": `${siteOrigin}/about#faq`,
  about: { "@id": organization["@id"] },
  mainEntity: faqText.map(({ question, answer }) => ({
    "@type": "Question",
    name: question,
    acceptedAnswer: { "@type": "Answer", text: answer },
  })),
});

const jsonLd = (data) => ({ tag: "script", type: "application/ld+json", text: JSON.stringify(data) });

function publicationSchema(page) {
  const { libraryKey, item } = page.publication;
  const library = libraries[libraryKey];
  const url = `${siteOrigin}${page.path}`;
  const published = isoDate(item.date);
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": libraryKey === "founderReports" ? "Report" : "Article",
        "@id": `${url}#publication`,
        headline: item.title,
        name: item.title,
        description: page.description,
        url,
        mainEntityOfPage: url,
        ...(published ? { datePublished: published } : {}),
        inLanguage: "en",
        author: organization,
        publisher: organization,
        isAccessibleForFree: true,
        ...(item.pageCount ? { numberOfPages: item.pageCount } : {}),
        encoding: { "@type": "MediaObject", contentUrl: `${siteOrigin}${item.pdfPath}`, encodingFormat: "application/pdf" },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: `${siteOrigin}/` },
          { "@type": "ListItem", position: 2, name: library.listLabel, item: `${siteOrigin}${library.route}` },
          { "@type": "ListItem", position: 3, name: item.title, item: url },
        ],
      },
    ],
  };
}

// Web editions: a full NewsArticle graph (authors as people, entities, sources, FAQ, glossary).
function webEditionSchema(page) {
  const { libraryKey, item } = page.publication;
  const { edition } = page;
  const library = libraries[libraryKey];
  const url = `${siteOrigin}${page.path}`;
  const entity = ({ type, name, sameAs }) => ({ "@type": type, name, sameAs });
  const words = [
    ...(edition.takeaways || []),
    ...edition.sections.flatMap((s) => [s.title, s.intro || "", ...s.blocks.map((b) => b.text || (b.items || []).join(" "))]),
  ].join(" ").split(/\s+/).filter(Boolean).length;
  const division = divisionFor(item);
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": ["NewsArticle", "AnalysisNewsArticle"],
        "@id": `${url}#article`,
        headline: edition.headline,
        alternativeHeadline: edition.seo.title.replace(/ \| AIS$/, ""),
        description: edition.seo.description,
        abstract: edition.dek,
        url,
        mainEntityOfPage: { "@type": "WebPage", "@id": url },
        datePublished: edition.datePublished,
        dateModified: edition.dateModified,
        inLanguage: "en",
        image: [
          { "@type": "ImageObject", url: `${siteOrigin}${edition.seo.ogImage}`, width: 1200, height: 630 },
          ...[edition.cover, edition.heroImage].filter(Boolean).map((img) => ({ "@type": "ImageObject", url: `${siteOrigin}${img.src}`, width: img.width, height: img.height })),
        ],
        articleSection: edition.seo.section,
        keywords: edition.seo.keywords.join(", "),
        wordCount: words,
        timeRequired: `PT${edition.readingMinutes}M`,
        author: edition.authors.map((a) => ({
          "@type": "Person",
          name: a.name,
          jobTitle: a.role,
          image: `${siteOrigin}${a.photo}`,
          affiliation: { "@id": organization["@id"] },
          worksFor: { "@id": organization["@id"] },
          ...(a.linkedin ? { sameAs: [a.linkedin], url: a.linkedin } : {}),
        })),
        publisher: organization,
        sourceOrganization: { "@id": organization["@id"] },
        isAccessibleForFree: true,
        isPartOf: { "@type": "CollectionPage", name: `${library.listLabel} | ${siteName}`, url: `${siteOrigin}${library.route}` },
        ...(division ? { genre: `${division.name} newsletter` } : {}),
        about: edition.about.map(entity),
        mentions: edition.mentions.map(entity),
        citation: edition.sources.filter((s) => s.url).map((s) => ({ "@type": "CreativeWork", name: s.title, url: s.url, ...(s.publisher ? { publisher: { "@type": "Organization", name: s.publisher } } : {}), ...(s.date ? { datePublished: s.date } : {}) })),
        hasPart: edition.sections.map((s) => ({ "@type": "WebPageElement", name: s.title, url: `${url}#${s.id}` })),
        ...(item.pdfPath ? { encoding: { "@type": "MediaObject", contentUrl: `${siteOrigin}${item.pdfPath}`, encodingFormat: "application/pdf" } } : {}),
      },
      ...(edition.faq?.length ? [{
        "@type": "FAQPage",
        "@id": `${url}#faq`,
        isPartOf: { "@id": `${url}#article` },
        mainEntity: edition.faq.map(({ q, a }) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })),
      }] : []),
      ...(edition.glossary?.length ? [{
        "@type": "DefinedTermSet",
        "@id": `${url}#glossary`,
        name: `Glossary: ${edition.headline}`,
        hasDefinedTerm: edition.glossary.map(({ term, def }) => ({ "@type": "DefinedTerm", name: term, description: def })),
      }] : []),
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: `${siteOrigin}/` },
          { "@type": "ListItem", position: 2, name: library.listLabel, item: `${siteOrigin}${library.route}` },
          { "@type": "ListItem", position: 3, name: item.title, item: url },
        ],
      },
    ],
  };
}

// Shared by static HTML generation and client-side navigation.
export function getHeadTags(pathname) {
  const path = pathname.replace(/\/+$/, "") || "/";
  const page = sitePages.find((entry) => entry.path === path);
  const title = page?.title || "Page Not Found | AIS";
  const description = page?.description || "This page could not be found. Return to the AIS homepage to explore publications, events, and our team.";
  const pageImage = page?.image || defaultImage;
  const tags = [
    { tag: "title", text: title },
    { tag: "meta", name: "description", content: description },
    { tag: "meta", name: "robots", content: page ? "index, follow" : "noindex, follow" },
    { tag: "meta", property: "og:title", content: title },
    { tag: "meta", property: "og:description", content: description },
    { tag: "meta", property: "og:type", content: page?.type || "website" },
    { tag: "meta", property: "og:site_name", content: siteName },
    { tag: "meta", property: "og:image", content: pageImage.url },
    { tag: "meta", property: "og:image:type", content: pageImage.type },
    { tag: "meta", property: "og:image:width", content: String(pageImage.width) },
    { tag: "meta", property: "og:image:height", content: String(pageImage.height) },
    { tag: "meta", property: "og:image:alt", content: pageImage.alt },
    { tag: "meta", name: "twitter:card", content: "summary_large_image" },
    { tag: "meta", name: "twitter:title", content: title },
    { tag: "meta", name: "twitter:description", content: description },
    { tag: "meta", name: "twitter:image", content: pageImage.url },
    { tag: "meta", name: "twitter:image:alt", content: pageImage.alt },
  ];
  const edition = page?.edition;
  if (edition) {
    tags.push(
      { tag: "meta", property: "article:published_time", content: edition.datePublished },
      { tag: "meta", property: "article:modified_time", content: edition.dateModified },
      { tag: "meta", property: "article:section", content: edition.seo.section },
      ...edition.seo.keywords.slice(0, 6).map((keyword) => ({ tag: "meta", property: "article:tag", content: keyword })),
      { tag: "meta", name: "author", content: edition.authors.map((a) => a.name).join(", ") },
      { tag: "link", rel: "alternate", type: "text/markdown", href: `${siteOrigin}${page.path}.md`, title: "Plain text version for AI assistants" },
    );
  }
  if (page) {
    tags.push(
      { tag: "link", rel: "canonical", href: `${siteOrigin}${page.canonicalPath || page.path}` },
      { tag: "meta", property: "og:url", content: `${siteOrigin}${page.canonicalPath || page.path}` },
    );
  }
  if (path === "/") {
    tags.push(jsonLd({
      "@context": "https://schema.org",
      "@graph": [organization, {
        "@type": "WebSite",
        "@id": `${siteOrigin}/#website`,
        name: siteName,
        alternateName: "AIS",
        url: `${siteOrigin}/`,
        publisher: { "@id": organization["@id"] },
        inLanguage: "en",
      }],
    }));
  }
  if (path === "/about") tags.push(jsonLd(faqSchema()));
  if (page?.edition) tags.push(jsonLd(webEditionSchema(page)));
  else if (page?.publication) tags.push(jsonLd(publicationSchema(page)));
  return tags;
}
