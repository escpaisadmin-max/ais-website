// A web edition that looks like its PDF: the cover, the dark page header band, two justified
// columns of text with the "(1) Introduction" style headings, the PDF's own figures with their
// captions and sources, and the authors grid. All text is real HTML, so crawlers read it.
import { trackGoal } from "../../lib/analytics.js";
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

// The PDF balances its two columns on every page. One long multi-column block on the web would
// run the left column down the whole article before the right one starts, so the reader has to
// scroll back up. Instead each section is cut into short "pages" of about PAGE_WORDS words, each
// its own balanced two-column block, so a left/right pair fits on one screen. Figures sit between
// pages at full width, as in the PDF.
const PAGE_WORDS = 380;
const MIN_TAIL_WORDS = 140;
const words = (t) => t.split(/\s+/).filter(Boolean).length;

function paginate(blocks) {
  const out = []; // { type: "page", paras: [] } | { type: "figure", block }
  let page = null;
  let count = 0;
  const close = () => { if (page && page.paras.length) out.push(page); page = null; count = 0; };
  for (const block of blocks) {
    if (block.type === "figure") { close(); out.push({ type: "figure", block }); continue; }
    const w = words(block.text);
    if (page && count + w > PAGE_WORDS * 1.2) close(); // start a new page rather than overfill this one
    if (!page) page = { type: "page", paras: [] };
    page.paras.push(block);
    count += w;
    if (count >= PAGE_WORDS) close();
  }
  close();
  // Fold a short last page back into the one before it, unless a figure sits between them.
  for (let i = out.length - 1; i > 0; i--) {
    const cur = out[i], prev = out[i - 1];
    if (cur.type === "page" && prev.type === "page" && cur.paras.reduce((n, b) => n + words(b.text), 0) < MIN_TAIL_WORDS) {
      prev.paras.push(...cur.paras);
      out.splice(i, 1);
    }
  }
  return out;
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
        <img
          src={cover.src}
          srcSet={cover.srcSet}
          sizes={cover.sizes}
          width={cover.width}
          height={cover.height}
          alt={cover.alt}
          fetchPriority="high"
          decoding="async"
          className="absolute top-0 inset-x-0 w-full h-[min(66.667vw,1260px)] object-cover object-bottom"
        />
        {/* Same framing as the PDF cover: the sign's logo stays clear above the headline, the lower sign fades into navy. */}
        <div className="absolute top-0 inset-x-0 h-[min(66.667vw,1260px)]" style={{ background: `linear-gradient(to bottom, rgba(14,40,65,0) 70%, rgba(14,40,65,0.65) 85%, ${NAVY} 100%)` }} aria-hidden="true" />
        <div className="relative max-w-[1100px] mx-auto px-6 md:px-12 pt-[min(56vw,1060px)] pb-8">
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

      {/* Pages 2 to 8 as one long page */}
      <div className="max-w-[1100px] mx-auto md:mt-10 bg-white md:shadow-sm">
        <div className="hidden md:block px-12 py-5" style={{ backgroundColor: NAVY }}>
          <p className="text-[#F8FCFE] text-xl md:text-[1.7rem] font-bold leading-tight" aria-hidden="true">{edition.headline}</p>
        </div>

        <div className="px-6 md:px-12 pt-10 pb-6">
          <div className="text-[15px] leading-[1.5] text-black">
            {edition.sections.map((section) => (
              <section key={section.id} id={section.id} aria-labelledby={`${section.id}-title`} className="scroll-mt-24 mb-[1.2em]">
                {paginate(section.blocks).map((part, pi) =>
                  part.type === "figure" ? (
                    <Figure key={pi} block={part.block} />
                  ) : (
                    <div key={pi} className="pdf-columns">
                      {pi === 0 && <h2 id={`${section.id}-title`} className="text-[15px] font-bold text-black pdf-keep-with-next">{section.title}</h2>}
                      {part.paras.map((block, i) => (
                        <p key={i} className="mb-[1.2em] text-justify hyphens-auto">{block.text}</p>
                      ))}
                    </div>
                  ),
                )}
              </section>
            ))}
          </div>
        </div>

        {/* Authors (page 8) */}
        <section aria-labelledby="authors-title" className="px-6 md:px-12 pb-12">
          <h2 id="authors-title" className="sr-only">Authors</h2>
          <div className="border-t border-neutral-400 pt-10">
            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-x-16 gap-y-8 max-w-[760px] mx-auto">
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
          </div>
        </section>

        {/* Not in the PDF: sources and the usual disclaimer, kept small */}
        <section id="sources" aria-labelledby="sources-title" className="px-6 md:px-12 pb-12">
          <div className="border-t border-neutral-300 pt-6 text-[12px] text-neutral-600 leading-relaxed">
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
