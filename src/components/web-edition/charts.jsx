// Native, crawlable charts for web editions: inline SVG with the numbers as real text, one
// navy tonal palette (Economist/FT style), and a data table in a <details> for screen readers.
import { useEffect, useId, useMemo, useRef, useState } from "react";

const NAVY = "#1E3360";
const SLATE = "#3E4E62";
const SILVER = "#D9D9D9";
const PERI = "#B7C8E8";
const TONES = [NAVY, "#6F82A8", "#A9B8D3"];

const fmt = (value, { decimals = 1, unit = "" } = {}) => {
  const n = Number(value).toFixed(decimals);
  return unit === "$" ? `$${n}` : `${n}${unit}`;
};

// Draw charts at their real width so text stays legible on phones. The server renders the
// desktop width; after hydration the chart redraws at the measured width.
function useWidth(initial) {
  const ref = useRef(null);
  const [width, setWidth] = useState(initial);
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof ResizeObserver === "undefined") return undefined;
    const observer = new ResizeObserver(([entry]) => setWidth(Math.round(Math.min(initial, Math.max(320, entry.contentRect.width)))));
    observer.observe(el);
    return () => observer.disconnect();
  }, [initial]);
  return [ref, width];
}

export function ChartFrame({ id, title, subtitle, source, children, table }) {
  return (
    <figure id={id} className="my-10 not-prose">
      <figcaption className="mb-4">
        <span className="block text-lg font-bold text-ais-navy leading-snug">{title}</span>
        {subtitle && <span className="block text-sm text-ais-gray mt-1 font-sans">{subtitle}</span>}
      </figcaption>
      {children}
      {source && <p className="text-xs text-ais-gray mt-3 font-sans">Source: {source}</p>}
      {table && (
        <details className="mt-2 text-sm font-sans">
          <summary className="cursor-pointer text-ais-slate hover:text-ais-navy">Show the data</summary>
          <div className="overflow-x-auto mt-2">{table}</div>
        </details>
      )}
    </figure>
  );
}

function DataTable({ caption, columns, rows }) {
  return (
    <table className="w-full text-left border-collapse text-sm">
      <caption className="sr-only">{caption}</caption>
      <thead>
        <tr>{columns.map((c) => <th key={c} scope="col" className="py-1.5 pr-4 border-b border-ais-silver font-semibold text-ais-navy">{c}</th>)}</tr>
      </thead>
      <tbody>
        {rows.map((r) => (
          <tr key={r[0]}>{r.map((cell, i) => i === 0
            ? <th key={i} scope="row" className="py-1.5 pr-4 border-b border-ais-silver/50 font-normal text-ais-navy">{cell}</th>
            : <td key={i} className="py-1.5 pr-4 border-b border-ais-silver/50 tabular-nums text-ais-navy/80">{cell}</td>)}
          </tr>
        ))}
      </tbody>
    </table>
  );
}

/** Horizontal dot plot: one row per item, one tonal dot per column, a connecting line. */
export function DotPlot({ chart, id }) {
  const { columns, rows, domain, unit = "", decimals = 1, reference } = chart;
  const [lo, hi] = domain;
  const [ref, W] = useWidth(640);
  const narrow = W < 480;
  const left = narrow ? 96 : 150;
  const right = 24;
  const rowH = 54;
  const top = (columns.length > 1 ? 34 : 14) + (reference ? 22 : 0);
  const H = top + rows.length * rowH + 30;
  const x = (v) => left + ((v - lo) / (hi - lo)) * (W - left - right);
  const ticks = useMemo(() => {
    const step = (hi - lo) / 5;
    return Array.from({ length: 6 }, (_, i) => lo + i * step);
  }, [lo, hi]);

  return (
    <ChartFrame
      id={id}
      title={chart.title}
      subtitle={chart.subtitle}
      source={chart.source}
      table={<DataTable caption={chart.title} columns={["", ...columns.map((c) => c.label)]} rows={rows.map((r) => [r.label, ...columns.map((c) => fmt(r.values[c.key], { decimals, unit }))])} />}
    >
      <div ref={ref}>
      <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H} className="w-full h-auto font-sans" role="img" aria-label={`${chart.title}. ${rows.map((r) => `${r.label}: ${columns.map((c) => `${c.label} ${fmt(r.values[c.key], { decimals, unit })}`).join(", ")}`).join("; ")}.`}>
        {columns.length > 1 && columns.map((c, i) => (
          <g key={c.key} transform={`translate(${narrow ? 8 + i * ((W - 16) / columns.length) : left + i * 150}, 12)`}>
            <circle cx="6" cy="0" r="5.5" fill={TONES[i]} />
            <text x="16" y="4" fontSize="12" fill={SLATE}>{c.label}</text>
          </g>
        ))}
        {ticks.map((t) => (
          <g key={t}>
            <line x1={x(t)} x2={x(t)} y1={top - 6} y2={H - 26} stroke={SILVER} strokeWidth="1" />
            <text x={x(t)} y={H - 10} fontSize="11" fill="#646464" textAnchor="middle">{fmt(t, { decimals: unit === "$" ? 2 : 0, unit })}</text>
          </g>
        ))}
        {reference && (
          <g>
            <line x1={x(reference.value)} x2={x(reference.value)} y1={top - 6} y2={H - 26} stroke={NAVY} strokeDasharray="3 3" strokeWidth="1.2" />
            <text x={x(reference.value) + 4} y={top - 12} fontSize="11" fill={NAVY}>{reference.label}: {fmt(reference.value, { decimals, unit })}</text>
          </g>
        )}
        {rows.map((r, ri) => {
          const y = top + ri * rowH + rowH / 2;
          const vals = columns.map((c) => r.values[c.key]);
          return (
            <g key={r.label}>
              <text x={left - 10} y={y + 4} fontSize={narrow ? 11.5 : 13} textAnchor="end" fill={NAVY} fontWeight={r.highlight ? 700 : 400}>{narrow ? r.label.replace("Google ", "") : r.label}</text>
              {vals.length > 1 && <line x1={x(Math.min(...vals))} x2={x(Math.max(...vals))} y1={y} y2={y} stroke={PERI} strokeWidth="3" />}
              {columns.map((c, ci) => {
                // First value labelled above; the others below, the lower one to the left and
                // the higher one to the right, so close values never overlap.
                const v = r.values[c.key];
                const others = vals.filter((_, j) => j !== 0);
                const below = ci > 0 && others.length > 1;
                const anchor = !below ? "middle" : v === Math.min(...others) ? "end" : "start";
                const dx = anchor === "end" ? -3 : anchor === "start" ? 3 : 0;
                return (
                  <g key={c.key}>
                    <circle cx={x(v)} cy={y} r={r.highlight ? 7 : 6} fill={TONES[ci]} stroke="white" strokeWidth="1.5" />
                    <text x={x(v) + dx} y={below ? y + 20 : y - 11} fontSize="11" textAnchor={anchor} fill={SLATE}>{fmt(v, { decimals, unit })}</text>
                  </g>
                );
              })}
            </g>
          );
        })}
      </svg>
      </div>
    </ChartFrame>
  );
}

/** Rebased line chart with event markers and a hover/tap readout. */
export function PriceIndexChart({ chart, prices, events = [], id }) {
  const uid = useId();
  const [hover, setHover] = useState(null);
  const order = chart.seriesOrder.filter((k) => prices?.series?.[k]?.length);
  const dates = useMemo(() => (prices?.series?.[order[0]] || []).map(([d]) => d), [prices, order]);

  // Rebase each series to 100 at its first value (6 October).
  const rebased = useMemo(() => Object.fromEntries(order.map((k) => {
    const s = prices.series[k];
    const first = s[0][1];
    return [k, s.map(([d, v]) => [d, (v / first) * 100, v])];
  })), [prices, order]);

  const [ref, W] = useWidth(720);
  if (!order.length || !dates.length) return null;

  const narrow = W < 520;
  const H = narrow ? 300 : 380;
  const pad = { l: 34, r: narrow ? 92 : 118, t: 16, b: 34 };
  const all = order.flatMap((k) => rebased[k].map(([, v]) => v));
  const lo = Math.floor(Math.min(...all) / 10) * 10;
  const hi = Math.ceil(Math.max(...all) / 10) * 10;
  const x = (i) => pad.l + (i / (dates.length - 1)) * (W - pad.l - pad.r);
  const y = (v) => pad.t + (1 - (v - lo) / (hi - lo)) * (H - pad.t - pad.b);
  const idx = (d) => dates.indexOf(d);
  const ticks = [];
  for (let v = lo; v <= hi; v += 10) ticks.push(v);
  const monthTicks = dates.map((d, i) => [d, i]).filter(([d], i) => i === 0 || d.slice(5, 7) !== dates[i - 1].slice(5, 7));
  const fmtDate = (d) => new Date(`${d}T12:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "short", timeZone: "UTC" });

  // End labels without overlaps.
  const ends = order.map((k) => ({ k, v: rebased[k].at(-1)[1] })).sort((a, b) => b.v - a.v);
  let lastY = -Infinity;
  const endY = {};
  for (const e of ends) { const yy = Math.max(y(e.v), lastY + 15); endY[e.k] = yy; lastY = yy; }

  const onMove = (event) => {
    const svg = event.currentTarget;
    const rect = svg.getBoundingClientRect();
    const px = ((event.clientX - rect.left) / rect.width) * W;
    const i = Math.round(((px - pad.l) / (W - pad.l - pad.r)) * (dates.length - 1));
    setHover(i >= 0 && i < dates.length ? i : null);
  };

  const markers = events.filter((e) => idx(e.date) >= 0);
  const tableRows = dates.map((d, i) => [d, ...order.map((k) => rebased[k][i][2].toFixed(2))]);

  return (
    <ChartFrame
      id={id}
      title={chart.title}
      subtitle={chart.subtitle}
      source={chart.source}
      table={<DataTable caption="Daily closing prices, US$" columns={["Date", ...order.map((k) => `${chart.labels[k]} ($)`)]} rows={tableRows} />}
    >
      <div className="relative" ref={ref}>
        <svg
          viewBox={`0 0 ${W} ${H}`}
          width={W}
          height={H}
          className="w-full h-auto font-sans touch-pan-y"
          role="img"
          aria-labelledby={`${uid}-desc`}
          onPointerMove={onMove}
          onPointerLeave={() => setHover(null)}
        >
          <desc id={`${uid}-desc`}>
            {`${chart.title}. Rebased to 100 on ${fmtDate(dates[0])}. On ${fmtDate(dates.at(-1))}: ${order.map((k) => `${chart.labels[k]} ${rebased[k].at(-1)[1].toFixed(0)}`).join(", ")}.`}
          </desc>
          {ticks.map((t) => (
            <g key={t}>
              <line x1={pad.l} x2={W - pad.r} y1={y(t)} y2={y(t)} stroke={t === 100 ? "#9aa5b8" : SILVER} strokeWidth="1" />
              <text x={pad.l - 8} y={y(t) + 4} fontSize="11" textAnchor="end" fill="#646464">{t}</text>
            </g>
          ))}
          {monthTicks.map(([d, i]) => (
            <text key={d} x={x(i)} y={H - 12} fontSize="11" fill="#646464" textAnchor={i === 0 ? "start" : "middle"}>{fmtDate(d)}</text>
          ))}
          {markers.map((e, n) => (
            <g key={e.date}>
              <line x1={x(idx(e.date))} x2={x(idx(e.date))} y1={pad.t} y2={H - pad.b} stroke={PERI} strokeDasharray="2 3" />
              <circle cx={x(idx(e.date))} cy={pad.t + 8} r="8" fill="white" stroke={NAVY} />
              <text x={x(idx(e.date))} y={pad.t + 12} fontSize="10" textAnchor="middle" fill={NAVY}>{n + 1}</text>
            </g>
          ))}
          {[...order].reverse().map((k) => {
            const strong = k === chart.highlight;
            const d = rebased[k].map(([, v], i) => `${i ? "L" : "M"}${x(i).toFixed(1)},${y(v).toFixed(1)}`).join("");
            return <path key={k} d={d} fill="none" stroke={strong ? NAVY : k === "AVGO" ? "#6F82A8" : "#A9B8D3"} strokeWidth={strong ? 2.6 : 1.6} strokeLinejoin="round" />;
          })}
          {order.map((k) => (
            <text key={k} x={W - pad.r + 8} y={endY[k] + 4} fontSize="12" fill={k === chart.highlight ? NAVY : SLATE} fontWeight={k === chart.highlight ? 700 : 400}>
              {chart.labels[k]} {rebased[k].at(-1)[1].toFixed(0)}
            </text>
          ))}
          {hover !== null && (
            <g pointerEvents="none">
              <line x1={x(hover)} x2={x(hover)} y1={pad.t} y2={H - pad.b} stroke={NAVY} strokeWidth="1" />
              {order.map((k) => <circle key={k} cx={x(hover)} cy={y(rebased[k][hover][1])} r="3.5" fill={k === chart.highlight ? NAVY : "#6F82A8"} />)}
            </g>
          )}
        </svg>
        {hover !== null && (
          <div
            className="absolute top-2 pointer-events-none bg-white/95 border border-ais-silver rounded px-3 py-2 text-xs font-sans shadow-sm"
            style={{ left: `${Math.min(70, Math.max(2, (x(hover) / W) * 100 - 8))}%` }}
            aria-hidden="true"
          >
            <p className="font-semibold text-ais-navy mb-1">{fmtDate(dates[hover])}</p>
            {order.map((k) => (
              <p key={k} className="tabular-nums text-ais-navy/80">{chart.labels[k]}: ${rebased[k][hover][2].toFixed(2)} ({rebased[k][hover][1].toFixed(1)})</p>
            ))}
          </div>
        )}
      </div>
      {markers.length > 0 && (
        <ol className="mt-4 grid sm:grid-cols-2 gap-x-6 gap-y-1 text-xs font-sans text-ais-slate">
          {markers.map((e, n) => <li key={e.date}><span className="font-semibold text-ais-navy">{n + 1}. {fmtDate(e.date)}</span> {e.label}</li>)}
        </ol>
      )}
    </ChartFrame>
  );
}

export function FallbackFigure({ chart, id }) {
  const img = chart.fallbackImage;
  return (
    <ChartFrame id={id} title={chart.title} subtitle={chart.subtitle} source={chart.source}>
      <img src={img.src} width={img.width} height={img.height} alt={chart.title} loading="lazy" decoding="async" className="w-full h-auto" />
    </ChartFrame>
  );
}
