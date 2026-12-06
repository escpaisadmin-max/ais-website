// A web edition that looks like its PDF: the cover, the dark page header band, two justified
// columns of text with the "(1) Introduction" style headings, the PDF's own figures with their
// captions and sources, and the authors grid. All text is real HTML, so crawlers read it.
import { trackGoal } from "../../lib/analytics.js";
import { Fragment } from "react";
import { Link } from "react-router-dom";
import { libraries, publicationPath } from "../../lib/publications.js";

const NAVY = "#0E2841";
const font = { fontFamily: 'Aptos, "Helvetica Neue", Helvetica, Arial, sans-serif' };

function Figure({ block }) {
  return (
    <figure className="pdf-span-all my-8">
      <figcaption className="text-[13px] font-bold text-black mb-3">{block.caption}</figcaption>
      <img
        src={block.src}
        width={block.width}
        height={block.height}
        alt={block.alt}
        loading="lazy"
        decoding="async"
        className="w-full h-auto"
      />
      <p className="text-[11px] italic text-neutral-600 mt-2 leading-snug">{block.source}</p>
    </figure>
  );
}

// The web edition is laid out in the PDF's own pages: each page is a sheet with the navy title
// band, two balanced columns and a page number, and figures sit where the PDF puts them. It is still
// one HTML document with real headings and paragraphs, so search engines read it as one article.
// Blocks carry the PDF page they sit on (`page`); an edition without that is paged automatically
// at about AUTO_PAGE_WORDS words a page, which is roughly one PDF page.
const AUTO_PAGE_WORDS = 470;
const FIGURE_WORDS = 220;
const words = (t) => t.split(/\s+/).filter(Boolean).length;

function buildPages(sections) {
  const items = sections.flatMap((section) => section.blocks.map((block, i) => ({ section, block, startsSection: i === 0 })));
  if (!items.every((it) => it.block.page)) {
    let page = 2;
    let count = 0;
    for (const it of items) {
      const w = it.block.type === "figure" ? FIGURE_WORDS : words(it.block.text);
      if (count > 0 && count + w > AUTO_PAGE_WORDS * 1.15) { page += 1; count = 0; }
      it.page = page;
      count += w;
    }
  }
  const pages = new Map();
  for (const it of items) {
    const n = it.block.page ?? it.page;
    if (!pages.has(n)) pages.set(n, []);
    pages.get(n).push(it);
  }
  return [...pages.entries()].sort((x, y) => x[0] - y[0]);
}

// Consecutive paragraphs of a page share one balanced two-column block; a figure breaks it.
function runs(items) {
  const out = [];
  for (const it of items) {
    if (it.block.type === "figure") out.push({ figure: it.block });
    else if (out.length && out[out.length - 1].items) out[out.length - 1].items.push(it);
    else out.push({ items: [it] });
  }
  return out;
}

function Sheet({ headline, number, children }) {
  return (
    <div className="bg-white md:shadow-sm mb-3 md:mb-10">
      <div className="hidden md:block px-12 py-5" style={{ backgroundColor: NAVY }}>
        <p className="text-[#F8FCFE] text-[1.6rem] font-bold leading-tight" aria-hidden="true">{headline}</p>
      </div>
      <div className="px-6 md:px-12 pt-10 pb-4">{children}</div>
      <div className="mx-6 md:mx-12 border-t border-neutral-400 py-3 text-center text-[12px] text-neutral-400" aria-hidden="true">{number}</div>
    </div>
  );
}

function PdfButtons({ item, library }) {
  if (!item.pdfPath) return null;
  return (
    <div className="flex flex-wrap gap-3">
      <a href={item.pdfPath} className="px-4 py-2 bg-white text-[#0E2841] text-sm font-semibold rounded-sm hover:bg-white/90 transition-colors">Read the PDF</a>
      <a
        href={item.downloadPath || item.pdfPath}
        download
        onClick={() => trackGoal("publication_download", { publication_type: library.goalType, publication_id: item.id })}
        className="px-4 py-2 border border-white/70 text-white text-sm font-semibold rounded-sm hover:bg-white/10 transition-colors"
      >
        Download PDF
      </a>
    </div>
  );
}

export default function PdfEdition({ item, edition, libraryKey }) {
  const library = libraries[libraryKey];
  const { cover } = edition;
  const more = library.items.filter((o) => o.id !== item.id && o.department === item.department).slice(0, 4);

  return (
    <article className="bg-neutral-100 pb-16" style={font}>
      {/* Cover (page 1) */}
      <header className="relative overflow-hidden text-[#F8FCFE]" style={{ backgroundColor: NAVY }}>
        {/* The photo band is as tall as the photo allows (3:2) but never so tall that the headline drops
            below the fold: it shrinks with the window height, anchored at the bottom so the sign stays in
            view, and the headline sits on its lower edge like on the PDF cover. */}
        <div className="relative h-[min(66.667vw,max(300px,calc(100svh-17rem)),1260px)]">
          <img
            src={cover.src}
            srcSet={cover.srcSet}
            sizes={cover.sizes}
            width={cover.width}
            height={cover.height}
            alt={cover.alt}
            fetchPriority="high"
            decoding="async"
            className="absolute inset-0 w-full h-full object-cover object-bottom"
          />
          <div className="absolute inset-0" style={{ background: `linear-gradient(to bottom, rgba(14,40,65,0) 58%, rgba(14,40,65,0.7) 80%, ${NAVY} 100%)` }} aria-hidden="true" />
        </div>
        <div className="relative max-w-[900px] mx-auto px-6 md:px-12 -mt-10 md:-mt-24 pb-8">
          <span className="inline-block border border-[#F8FCFE]/90 px-2.5 py-1 text-xs mb-5">{cover.tag}</span>
          <h1 className="text-4xl md:text-[3.25rem] font-bold leading-[1.12] max-w-3xl">{edition.headline}</h1>
          <div className="mt-10 border-t border-[#F8FCFE]/80 pt-3 flex flex-wrap items-center justify-between gap-4">
            <p className="text-sm">
              {edition.issueLabel} | <time dateTime={edition.datePublished}>{cover.footer.split("| ")[1] || edition.displayDate}</time>
            </p>
            <img src="/ais-logo-white.svg" alt="ESCP Alternative Investment Society" width="34" height="34" className="h-7 w-auto" />
          </div>
          {item.pdfPath && <div className="mt-6"><PdfButtons item={item} library={library} /></div>}
        </div>
      </header>

      {/* Pages 2 onwards, one sheet per PDF page */}
      <div className="max-w-[900px] mx-auto md:mt-10">
        {(() => {
          const pages = buildPages(edition.sections);
          const authorsPage = edition.authorsPage ?? (pages.length ? pages[pages.length - 1][0] + 1 : 2);
          return (
            <>
              {pages.map(([number, items]) => (
                <Sheet key={number} headline={edition.headline} number={number}>
                  <div className="text-[15px] leading-[1.5] text-black">
                    {runs(items).map((run, ri) =>
                      run.figure ? (
                        <Figure key={ri} block={run.figure} />
                      ) : (
                        <div key={ri} className="pdf-columns">
                          {run.items.map(({ section, block, startsSection }, i) => (
                            <Fragment key={i}>
                              {startsSection && <h2 id={section.id} className="text-[15px] font-bold text-black pdf-keep-with-next scroll-mt-24">{section.title}</h2>}
                              <p className="mb-[1.2em] text-justify hyphens-auto">{block.text}</p>
                            </Fragment>
                          ))}
                        </div>
                      ),
                    )}
                  </div>
                </Sheet>
              ))}

              <Sheet headline={edition.headline} number={authorsPage}>
                <section aria-labelledby="authors-title" className="py-6">
                  <h2 id="authors-title" className="sr-only">Authors</h2>
                  <ul className="grid grid-cols-1 sm:grid-cols-2 gap-x-16 gap-y-8 max-w-[680px] mx-auto">
                    {edition.authors.map((a) => (
                      <li key={a.name} className="flex items-center gap-5">
                        <img src={a.photo} alt="" width="96" height="96" loading="lazy" decoding="async" className="w-24 h-24 object-cover grayscale rounded-md bg-neutral-200" />
                        <div>
                          <p className="text-[13px] font-bold text-black">
                            {a.linkedin ? <a href={a.linkedin} rel="author noopener" target="_blank" className="hover:underline">{a.name}</a> : a.name}
                          </p>
                          <p className="text-[12px] italic text-neutral-700">{a.role}</p>
                        </div>
                      </li>
                    ))}
                  </ul>
                </section>
              </Sheet>
            </>
          );
        })()}

        {/* Not in the PDF: sources and the usual disclaimer, kept small */}
        <section id="sources" aria-labelledby="sources-title" className="px-6 md:px-0 pt-2 pb-4">
          <div className="text-[12px] text-neutral-600 leading-relaxed">
            <details>
              <summary id="sources-title" className="cursor-pointer text-neutral-800 font-semibold">Sources</summary>
              <ol className="mt-3 space-y-1 list-decimal pl-5">
                {edition.sources.map((s) => (
                  <li key={s.id}>
                    {s.url ? <a href={s.url} className="underline underline-offset-2 hover:text-black" rel="noopener" target="_blank">{s.title}</a> : s.title}
                    {s.publisher && <>, {s.publisher}</>}
                    {s.date && <>, {s.date}</>}
                  </li>
                ))}
              </ol>
            </details>
            <p className="mt-4">{edition.disclaimer}</p>
            {more.length > 0 && (
              <nav aria-label={`More ${cover.tag} newsletters`} className="mt-6">
                <p className="text-neutral-800 font-semibold">More {cover.tag} newsletters</p>
                <ul className="mt-2 space-y-1">
                  {more.map((o) => (
                    <li key={o.id}><Link to={publicationPath(libraryKey, o.id)} className="underline underline-offset-2 hover:text-black">{o.title}</Link>{o.date && <>, {o.date}</>}</li>
                  ))}
                </ul>
                <p className="mt-2"><Link to={library.route} className="underline underline-offset-2 hover:text-black">All newsletters</Link></p>
              </nav>
            )}
          </div>
        </section>
      </div>
    </article>
  );
}
