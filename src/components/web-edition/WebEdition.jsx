// Web edition of a publication: the PDF rebuilt as a full article page. Everything that
// matters renders in the prerendered HTML (charts are inline SVG with real text, the FAQ and
// glossary are visible, interactive parts start from a meaningful default), so search engines
// and AI assistants read the whole piece. Heavy parts (the 3D chip viewer) load lazily.
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { trackGoal } from "../../lib/analytics.js";
import { divisionFor, libraries, publicationPath } from "../../lib/publications.js";
import { DotPlot, FallbackFigure, PriceIndexChart } from "./charts.jsx";
import ScenarioExplorer from "./ScenarioExplorer.jsx";
import PdfEdition from "./PdfEdition.jsx";
import ChipExplorer from "./chips/ChipExplorer.jsx";
import SystolicArray from "./chips/SystolicArray.jsx";

const fmtDay = (d) => new Date(`${d}T12:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "short", timeZone: "UTC" });

function SectionNav({ items }) {
  const [active, setActive] = useState(items[0]?.[0]);
  useEffect(() => {
    if (typeof IntersectionObserver === "undefined") return undefined;
    const observer = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && setActive(e.target.id)),
      { rootMargin: "-35% 0px -60% 0px" },
    );
    items.forEach(([id]) => { const el = document.getElementById(id); if (el) observer.observe(el); });
    return () => observer.disconnect();
  }, [items]);
  return (
    <nav aria-label="In this newsletter" className="sticky top-16 z-30 bg-white/95 backdrop-blur border-y border-ais-silver/60">
      <ol className="max-w-6xl mx-auto px-6 flex gap-1 overflow-x-auto no-scrollbar font-sans">
        {items.map(([id, label]) => (
          <li key={id} className="shrink-0">
            <a href={`#${id}`} className={`block px-3 py-3 text-sm border-b-2 transition-colors ${active === id ? "border-ais-navy text-ais-navy font-semibold" : "border-transparent text-ais-gray hover:text-ais-navy"}`}>
              {label}
            </a>
          </li>
        ))}
      </ol>
    </nav>
  );
}

function PdfButtons({ item, library, compact = false }) {
  if (!item.pdfPath) return null;
  return (
    <div className={`flex flex-wrap gap-3 font-sans ${compact ? "" : "mt-6"}`}>
      <a href={item.pdfPath} className="px-5 py-2.5 bg-ais-navy text-white text-sm font-semibold rounded hover:bg-ais-navy/85 transition-colors">Read the PDF</a>
      <a
        href={item.downloadPath || item.pdfPath}
        download
        onClick={() => trackGoal("publication_download", { publication_type: library.goalType, publication_id: item.id })}
        className="px-5 py-2.5 border border-ais-navy text-ais-navy text-sm font-semibold rounded hover:bg-ais-navy hover:text-white transition-colors"
      >
        Download PDF
      </a>
    </div>
  );
}

function Timeline({ events }) {
  return (
    <ol className="my-8 border-l-2 border-ais-periwinkle/70 pl-6 space-y-4 not-prose">
      {events.map((e) => (
        <li key={e.date} className="relative">
          <span className="absolute -left-[31px] top-1.5 w-3 h-3 rounded-full bg-white border-2 border-ais-navy" aria-hidden="true" />
          <p className="font-sans text-xs uppercase tracking-wider text-neutral-600"><time dateTime={e.date} className="font-semibold text-neutral-800">{fmtDay(e.date)}</time><span className="mx-2 text-neutral-300" aria-hidden="true">|</span>{e.label}</p>
          <p className="text-neutral-900 leading-relaxed">{e.text}</p>
        </li>
      ))}
    </ol>
  );
}

function Table({ table }) {
  return (
    <div className="my-8 overflow-x-auto not-prose">
      <table className="w-full text-left border-collapse font-sans text-sm">
        <caption className="text-left text-lg font-bold text-ais-navy mb-3 font-serif">{table.caption}</caption>
        <thead>
          <tr>{table.columns.map((c, i) => <th key={i} scope="col" className="py-2 pr-4 border-b-2 border-ais-navy/80 font-semibold text-ais-navy align-bottom">{c}</th>)}</tr>
        </thead>
        <tbody>
          {table.rows.map((row) => (
            <tr key={row[0]} className="align-top">
              {row.map((cell, i) => i === 0
                ? <th key={i} scope="row" className="py-2.5 pr-4 border-b border-ais-silver/70 font-semibold text-neutral-950">{cell}</th>
                : <td key={i} className="py-2.5 pr-4 border-b border-ais-silver/70 text-neutral-800 leading-snug">{cell}</td>)}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function Block({ block, edition }) {
  switch (block.type) {
    case "p":
      return <p>{block.text}</p>;
    case "h3":
      return <h3>{block.text}</h3>;
    case "callout":
      return (
        <aside className="not-prose my-8 rounded-lg bg-ais-ice/50 px-6 py-5">
          <p className="font-sans text-xs uppercase tracking-[0.16em] text-ais-slate mb-2">{block.label}</p>
          <p className="text-lg text-ais-navy leading-relaxed">{block.text}</p>
        </aside>
      );
    case "list": {
      const ListTag = block.ordered ? "ol" : "ul";
      return <ListTag>{block.items.map((text) => <li key={text}>{text}</li>)}</ListTag>;
    }
    case "stats":
      return (
        <dl className="not-prose my-8 grid grid-cols-2 lg:grid-cols-4 gap-px bg-ais-silver/70 border border-ais-silver/70 rounded-lg overflow-hidden">
          {block.items.map((s) => (
            <div key={s.label} className="bg-white p-4 flex flex-col">
              <dd className="order-1 text-2xl font-bold text-ais-navy tabular-nums">{s.value}</dd>
              <dt className="order-2 text-sm text-ais-navy/80 mt-1 leading-snug font-sans">{s.label}</dt>
              {s.note && <dd className="order-3 text-xs text-ais-gray mt-1 font-sans">{s.note}</dd>}
            </div>
          ))}
        </dl>
      );
    case "timeline":
      return <Timeline events={edition.timeline[block.ref]} />;
    case "table":
      return <Table table={edition.tables[block.ref]} />;
    case "chart": {
      const chart = edition.charts[block.ref];
      const chartId = `figure-${block.ref}`;
      if (chart.kind === "dots") return <DotPlot chart={chart} id={chartId} />;
      if (chart.kind === "line" && chart.prices) return <PriceIndexChart chart={chart} prices={chart.prices} events={edition.timeline.events} id={chartId} />;
      return <FallbackFigure chart={chart} id={chartId} />;
    }
    case "model":
      return <ScenarioExplorer model={edition.scenarios} explorer={block.explorer !== false} />;
    case "chips":
      return <div className="not-prose my-10 breakout"><ChipExplorer /></div>;
    case "systolic":
      return <div className="not-prose my-10 breakout"><SystolicArray /></div>;
    default:
      return null;
  }
}

const prose = "prose-article text-[1.0625rem] md:text-lg leading-[1.75] text-neutral-900";

function Section({ section, edition }) {
  return (
    <section id={section.id} aria-labelledby={`${section.id}-title`} className="scroll-mt-32 py-12 border-t border-ais-silver/50 first:border-t-0">
      {section.eyebrow && <p className="font-sans text-xs font-semibold uppercase tracking-[0.18em] text-neutral-500 mb-3">{section.eyebrow}</p>}
      <h2 id={`${section.id}-title`} className="text-3xl md:text-[2.1rem] font-bold text-ais-navy leading-tight mb-5">{section.title}</h2>
      {section.intro && <p className="text-xl text-neutral-700 leading-relaxed mb-6">{section.intro}</p>}
      <div className={prose}>
        {section.blocks.map((block, i) => <Block key={i} block={block} edition={edition} />)}
      </div>
    </section>
  );
}

export default function WebEdition({ item, edition, libraryKey }) {
  if (edition.layout === "pdf") return <PdfEdition item={item} edition={edition} libraryKey={libraryKey} />;
  const library = libraries[libraryKey];
  const division = divisionFor(item);
  const more = library.items.filter((o) => o.id !== item.id && o.department === item.department).slice(0, 3);
  const navItems = [
    ...edition.sections.map((s) => [s.id, s.nav]),
    ...(edition.faq?.length ? [["faq", "FAQ"]] : []),
    ...(edition.glossary?.length ? [["glossary", "Glossary"]] : []),
    ["sources", "Sources"],
  ];

  return (
    <article className="bg-white">
      <header className="bg-ais-ice/40 border-b border-ais-silver/50">
        <div className={`max-w-6xl mx-auto px-6 pt-10 pb-12 ${edition.heroImage ? "grid lg:grid-cols-[1.15fr_1fr] gap-10 items-center" : "max-w-3xl"}`}>
          <div>
            <nav aria-label="Breadcrumb" className="text-sm text-neutral-600 mb-6 font-sans">
              <ol className="flex flex-wrap gap-2">
                <li><Link to="/" className="hover:text-ais-navy">Home</Link> /</li>
                <li><Link to={library.route} className="hover:text-ais-navy">{library.listLabel}</Link> /</li>
                <li aria-current="page" className="text-neutral-900">{item.title}</li>
              </ol>
            </nav>
            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 mb-5 text-xs uppercase tracking-[0.14em] text-neutral-600 font-sans font-medium">
              {division && <span className="text-ais-navy font-semibold">{division.name}</span>}
              {division && <span className="text-neutral-300" aria-hidden="true">|</span>}
              <span>{edition.issueLabel}</span>
              <span className="text-neutral-300" aria-hidden="true">|</span>
              <time dateTime={edition.datePublished}>{edition.displayDate}</time>
              <span className="text-neutral-300" aria-hidden="true">|</span>
              <span>{edition.readingMinutes} min read</span>
            </div>
            <h1 className="text-4xl md:text-5xl font-bold text-ais-navy leading-[1.1] mb-5">{edition.headline}</h1>
            <p className="text-xl text-neutral-800 leading-relaxed">{edition.dek}</p>
            <div className="mt-5 font-sans">
              <p className="text-sm font-medium text-neutral-900">By the {division?.name || "AIS"} Team</p>
              <p className="text-xs text-neutral-500 mt-0.5">{edition.dataAsOf}</p>
            </div>
            <PdfButtons item={item} library={library} />
          </div>
          {edition.heroImage && (
            <div className="hidden lg:block">
              <img
                src={edition.heroImage.src}
                width={edition.heroImage.width}
                height={edition.heroImage.height}
                alt={edition.heroImage.alt}
                fetchPriority="high"
                decoding="async"
                className="w-full h-auto rounded-xl"
              />
            </div>
          )}
        </div>
      </header>

      <SectionNav items={navItems} />

      <div className="max-w-3xl mx-auto px-6">
        {edition.takeaways?.length > 0 && <section aria-labelledby="takeaways-title" className="my-10 border-y border-neutral-300 py-7">
          <h2 id="takeaways-title" className="font-sans text-xs font-semibold uppercase tracking-[0.18em] text-neutral-500 mb-4">Key takeaways</h2>
          <ul className="space-y-3 text-neutral-900 leading-relaxed list-disc pl-5 marker:text-neutral-400">
            {edition.takeaways.map((t) => <li key={t}>{t}</li>)}
          </ul>
        </section>}

        {edition.sections.map((section) => <Section key={section.id} section={section} edition={edition} />)}

        {edition.faq?.length > 0 && <section id="faq" aria-labelledby="faq-title" className="scroll-mt-32 py-12 border-t border-ais-silver/50">
          <p className="font-sans text-xs font-semibold uppercase tracking-[0.18em] text-neutral-500 mb-3">Questions</p>
          <h2 id="faq-title" className="text-3xl font-bold text-ais-navy mb-6">Frequently asked questions</h2>
          <div className="divide-y divide-ais-silver/70 border-y border-ais-silver/70">
            {edition.faq.map((f) => (
              <details key={f.q} className="group py-4" open>
                <summary className="cursor-pointer list-none flex justify-between gap-4 text-lg font-semibold text-neutral-950">
                  <h3 className="text-lg font-semibold">{f.q}</h3>
                  <span className="font-sans text-neutral-500 group-open:rotate-45 transition-transform" aria-hidden="true">+</span>
                </summary>
                <p className="mt-2 text-neutral-900 leading-relaxed">{f.a}</p>
              </details>
            ))}
          </div>
        </section>}

        {edition.glossary?.length > 0 && <section id="glossary" aria-labelledby="glossary-title" className="scroll-mt-32 py-12 border-t border-ais-silver/50">
          <h2 id="glossary-title" className="text-3xl font-bold text-ais-navy mb-6">Glossary</h2>
          <dl className="grid sm:grid-cols-2 gap-x-8 gap-y-5">
            {edition.glossary.map((g) => (
              <div key={g.term} id={`term-${g.term.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/-$/, "")}`}>
                <dt className="font-semibold text-neutral-950">{g.term}</dt>
                <dd className="text-neutral-800 leading-relaxed mt-1 text-[0.97rem]">{g.def}</dd>
              </div>
            ))}
          </dl>
        </section>}

        <section id="sources" aria-labelledby="sources-title" className="scroll-mt-32 py-12 border-t border-ais-silver/50">
          <h2 id="sources-title" className="text-3xl font-bold text-ais-navy mb-6">Sources and method</h2>
          {edition.sources.length > 0 && (
            <ol className="space-y-2 text-sm font-sans text-neutral-800 list-decimal pl-5">
              {edition.sources.map((s) => (
                <li key={s.id} id={`source-${s.id}`}>
                  {s.url ? <a href={s.url} className="text-ais-navy underline decoration-ais-periwinkle underline-offset-2 hover:decoration-ais-navy" rel="noopener" target="_blank">{s.title}</a> : s.title}
                  {s.publisher && <span className="text-neutral-600">, {s.publisher}</span>}
                  {s.date && <span className="text-neutral-600">, {s.date}</span>}
                </li>
              ))}
            </ol>
          )}
          <p className="mt-6 text-sm text-neutral-700 leading-relaxed">{edition.scenarios.method}</p>
          <p className="mt-4 text-sm text-neutral-600 leading-relaxed">{edition.disclaimer}</p>
        </section>

        <section aria-labelledby="authors-title" className="py-12 border-t border-ais-silver/50">
          <h2 id="authors-title" className="text-2xl font-bold text-ais-navy mb-6">The {division?.name || "AIS"} team</h2>
          <ul className="grid sm:grid-cols-2 gap-5">
            {edition.authors.map((a) => (
              <li key={a.name} className="flex items-center gap-4">
                <img src={a.photo} alt="" width="64" height="64" loading="lazy" decoding="async" className="w-16 h-16 rounded-full object-cover bg-ais-ice" />
                <div>
                  <p className="font-semibold text-ais-navy">{a.name}</p>
                  <p className="text-sm text-ais-gray font-sans">{a.role}</p>
                </div>
              </li>
            ))}
          </ul>
          <p className="mt-6 text-sm font-sans"><Link to="/about" className="text-ais-navy underline decoration-ais-periwinkle underline-offset-2">Meet the whole team</Link></p>
        </section>
      </div>

      {(item.pdfPath || more.length > 0) && (
        <section aria-labelledby="more-title" className="bg-ais-ice/40 border-t border-ais-silver/50 py-12">
          <div className="max-w-3xl mx-auto px-6">
            {item.pdfPath && (
              <div className="mb-10">
                <p className="text-lg text-ais-navy mb-3">Prefer the original layout? The PDF edition has the same analysis on {item.pageCount} pages.</p>
                <PdfButtons item={item} library={library} compact />
              </div>
            )}
            {more.length > 0 && (
              <>
                <h2 id="more-title" className="text-xl font-bold text-ais-navy mb-4">More from {division?.name || library.pluralLabel}</h2>
                <ul className="space-y-2">
                  {more.map((o) => (
                    <li key={o.id}>
                      <Link to={publicationPath(libraryKey, o.id)} className="text-ais-navy font-semibold hover:underline">{o.title}</Link>
                      {o.date && <span className="text-xs text-neutral-500 font-sans ml-2">{o.date}</span>}
                    </li>
                  ))}
                </ul>
                <p className="mt-6 font-sans"><Link to={library.route} className="text-sm text-ais-navy hover:underline">All {library.pluralLabel}</Link></p>
              </>
            )}
          </div>
        </section>
      )}
    </article>
  );
}
