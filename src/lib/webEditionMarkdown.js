// Plain markdown version of a web edition, served next to the page as <path>.md and linked
// with rel="alternate" so AI assistants can read the article without running JavaScript.
import { MODELS, MODEL_ORDER } from "../components/web-edition/chips/chipData.js";

const bn = (v) => (v >= 1000 ? `$${(v / 1000).toFixed(2).replace(/0$/, "")}tn` : `$${Math.round(v)}bn`);

function tableMd({ caption, columns, rows }) {
  return [`**${caption}**`, "", `| ${columns.join(" | ")} |`, `| ${columns.map(() => "---").join(" | ")} |`, ...rows.map((r) => `| ${r.join(" | ")} |`), ""].join("\n");
}

function blockMd(block, edition) {
  switch (block.type) {
    case "p": return `${block.text}\n`;
    case "h3": return `### ${block.text}\n`;
    case "figure": return `![${block.alt}](${block.src})\n\n*${block.caption}. ${block.source}*\n`;
    case "callout": return `> **${block.label}.** ${block.text}\n`;
    case "list": return `${block.items.map((t, i) => `${block.ordered ? `${i + 1}.` : "-"} ${t}`).join("\n")}\n`;
    case "stats": return `${block.items.map((s) => `- **${s.value}**: ${s.label}${s.note ? ` (${s.note})` : ""}`).join("\n")}\n`;
    case "timeline": return `${edition.timeline[block.ref].map((e) => `- **${e.date}, ${e.label}.** ${e.text}`).join("\n")}\n`;
    case "table": return tableMd(edition.tables[block.ref]);
    case "chart": {
      const c = edition.charts[block.ref];
      if (c.kind === "dots") return `${tableMd({ caption: `${c.title} (${c.subtitle})`, columns: ["", ...c.columns.map((x) => x.label)], rows: c.rows.map((r) => [r.label, ...c.columns.map((x) => String(r.values[x.key]))]) })}Source: ${c.source}\n`;
      return `*Figure: ${c.title}. ${c.subtitle}. Source: ${c.source}*\n`;
    }
    case "model": {
      const m = edition.scenarios;
      return `${tableMd({ caption: `2030 scenarios against the ${m.priceDate} price of $${m.priceUsd}`, columns: ["Case", "Market", "Nvidia share", "Gross margin", "Nvidia AI chip revenue", "Revenue needed to justify the price"], rows: m.cases.map((c) => [c.label, bn(c.market), `${c.share}%`, `${c.margin}%`, bn((c.market * c.share) / 100), bn(c.required)]) })}${m.method}\n`;
    }
    case "chips": return `${MODEL_ORDER.map((key) => { const m = MODELS[key]; return [`**${m.longLabel}** (illustrative, not to scale). ${m.summary}`, "", ...m.parts.map((part) => `- **${part.name}**: ${part.description}`), ""].join("\n"); }).join("\n")}`;
    default: return "";
  }
}

export function webEditionMarkdown(edition, url) {
  return [
    `# ${edition.headline}`,
    "",
    `${edition.dek}`,
    "",
    `${edition.issueLabel}, ESCP Alternative Investment Society (Hedge Funds), ${edition.displayDate}. ${edition.dataAsOf}. Web page: ${url}`,
    "",
    ...(edition.takeaways?.length ? ["## Key takeaways", "", ...edition.takeaways.map((t) => `- ${t}`), ""] : []),
    ...edition.sections.flatMap((s) => [`## ${s.title}`, "", ...(s.intro ? [s.intro, ""] : []), ...s.blocks.map((b) => blockMd(b, edition))]),
    ...(edition.faq?.length ? ["## Frequently asked questions", "", ...edition.faq.flatMap(({ q, a }) => [`### ${q}`, "", a, ""])] : []),
    ...(edition.glossary?.length ? ["## Glossary", "", ...edition.glossary.map(({ term, def }) => `- **${term}**: ${def}`), ""] : []),
    "## Sources",
    "",
    ...edition.sources.map((s, i) => `${i + 1}. ${s.url ? `[${s.title}](${s.url})` : s.title}${s.publisher ? `, ${s.publisher}` : ""}${s.date ? `, ${s.date}` : ""}`),
    "",
    `Authors: ${edition.authors.map((a) => `${a.name} (${a.role})`).join(", ")}.`,
    "",
    edition.disclaimer,
    "",
  ].join("\n");
}
