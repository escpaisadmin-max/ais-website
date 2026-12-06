// 2030 scenario explorer: the three published scenarios as a static, crawlable chart, plus
// sliders to build your own case. The threshold at a given margin interpolates linearly
// between the three published thresholds (it is never extrapolated past them).
import { useId, useMemo, useState } from "react";

const NAVY = "#1E3360";
const SLATE = "#3E4E62";
const SILVER = "#D9D9D9";
const PERI = "#B7C8E8";

const bn = (v) => (v >= 1000 ? `$${(v / 1000).toFixed(2).replace(/0$/, "")}tn` : `$${Math.round(v)}bn`);

function thresholdAt(cases, margin) {
  const pts = [...cases].sort((a, b) => a.margin - b.margin);
  if (margin <= pts[0].margin) return pts[0].required;
  if (margin >= pts.at(-1).margin) return pts.at(-1).required;
  const i = pts.findIndex((p) => p.margin >= margin);
  const a = pts[i - 1];
  const b = pts[i];
  return a.required + ((margin - a.margin) / (b.margin - a.margin)) * (b.required - a.required);
}

function Slider({ label, value, min, max, step, unit, onChange, describe }) {
  const id = useId();
  return (
    <div>
      <div className="flex items-baseline justify-between mb-1">
        <label htmlFor={id} className="text-sm font-semibold text-ais-navy">{label}</label>
        <output htmlFor={id} className="text-sm tabular-nums text-ais-navy font-sans">{describe ? describe(value) : `${value}${unit}`}</output>
      </div>
      <input
        id={id}
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="w-full accent-[#1E3360]"
      />
    </div>
  );
}

function Track({ revenue, required, max, label, strong }) {
  const pct = (v) => `${Math.min(100, (v / max) * 100)}%`;
  const ok = revenue >= required;
  return (
    <div className="grid grid-cols-[88px_1fr] sm:grid-cols-[120px_1fr] items-center gap-3 py-3">
      <div className="text-sm text-ais-navy leading-tight" style={{ fontWeight: strong ? 700 : 400 }}>{label}</div>
      <div className="relative h-9">
        <div className="absolute inset-x-0 top-1/2 h-px bg-ais-silver" />
        <div className="absolute top-1/2 h-[3px] -translate-y-1/2" style={{ left: pct(Math.min(revenue, required)), width: `calc(${pct(Math.max(revenue, required))} - ${pct(Math.min(revenue, required))})`, background: PERI }} />
        <div className="absolute top-1/2 -translate-x-1/2 -translate-y-1/2 w-[2px] h-6" style={{ left: pct(required), background: SLATE }} title="Needed to justify the price" />
        <div className="absolute top-1/2 -translate-x-1/2 -translate-y-1/2 w-3.5 h-3.5 rounded-full border-2 border-white" style={{ left: pct(revenue), background: NAVY }} />
        <span className="absolute -top-1 text-[11px] font-sans tabular-nums text-ais-navy -translate-x-1/2 whitespace-nowrap" style={{ left: pct(revenue) }}>{bn(revenue)}</span>
        <span className="absolute -bottom-1.5 text-[11px] font-sans tabular-nums text-ais-slate -translate-x-1/2 whitespace-nowrap" style={{ left: pct(required) }}>needs {bn(required)}</span>
      </div>
      <span className="sr-only">{`${label}: Nvidia 2030 AI chip revenue ${bn(revenue)}, the price needs ${bn(required)}, so the scenario ${ok ? "covers" : "falls short of"} the price.`}</span>
    </div>
  );
}

export default function ScenarioExplorer({ model, explorer = true }) {
  const { cases, priceUsd, priceDate } = model;
  const base = cases.find((c) => c.key === "base");
  const [inputs, setInputs] = useState({ market: base.market, share: base.share, margin: base.margin });
  const [preset, setPreset] = useState("base");
  const max = 1200;

  const result = useMemo(() => {
    const revenue = (inputs.market * inputs.share) / 100;
    const required = thresholdAt(cases, inputs.margin);
    return { revenue, required, neededShare: (required / inputs.market) * 100, grossProfit: revenue * (inputs.margin / 100) };
  }, [inputs, cases]);

  const set = (key) => (value) => { setInputs((s) => ({ ...s, [key]: value })); setPreset(null); };
  const apply = (c) => { setInputs({ market: c.market, share: c.share, margin: c.margin }); setPreset(c.key); };
  const covers = result.revenue >= result.required;

  return (
    <div className="my-10 not-prose">
      <figure>
        <figcaption className="mb-2">
          <span className="block text-lg font-bold text-ais-navy leading-snug">Only the bear case falls short of what the {priceDate} share price requires</span>
          <span className="block text-sm text-ais-gray mt-1 font-sans">Nvidia AI chip revenue in 2030 (dot) against the revenue needed to justify ${priceUsd} (line), US$</span>
        </figcaption>
        <div className="border-y border-ais-silver/70 divide-y divide-ais-silver/40">
          {cases.map((c) => (
            <Track
              key={c.key}
              label={<>{c.label}<span className="block text-xs text-ais-gray font-sans font-normal">{c.share}% of {bn(c.market)}, {c.margin}% GM</span></>}
              revenue={(c.market * c.share) / 100}
              required={c.required}
              max={max}
            />
          ))}
        </div>
        <div className="sr-only"><table>
          <caption>2030 scenarios</caption>
          <thead><tr><th scope="col">Case</th><th scope="col">Market</th><th scope="col">Nvidia share</th><th scope="col">Gross margin</th><th scope="col">Nvidia revenue</th><th scope="col">Revenue needed at ${priceUsd}</th></tr></thead>
          <tbody>{cases.map((c) => <tr key={c.key}><th scope="row">{c.label}</th><td>{bn(c.market)}</td><td>{c.share}%</td><td>{c.margin}%</td><td>{bn((c.market * c.share) / 100)}</td><td>{bn(c.required)}</td></tr>)}</tbody>
        </table></div>
        <p className="text-xs text-ais-gray mt-3 font-sans">For comparison: Nvidia's AI accelerator sales are tracking about {bn(model.revenue2026)} in 2026 and about {bn(model.outlook2027)} on its 75% growth outlook for next year. Source: {model.source}</p>
      </figure>

      {explorer && <section aria-labelledby="explorer-title" className="mt-10 rounded-xl border border-ais-silver/80 bg-ais-ice/30 p-6 md:p-8">
        <h3 id="explorer-title" className="text-xl font-bold text-ais-navy mb-1">Build your own 2030</h3>
        <p className="text-sm text-ais-navy/75 mb-5 font-sans">Set the market size, Nvidia's share and its gross margin, and see whether the result covers the {priceDate} price of ${priceUsd}.</p>
        <div className="flex flex-wrap gap-2 mb-6" role="group" aria-label="Start from a scenario">
          {cases.map((c) => (
            <button
              key={c.key}
              type="button"
              onClick={() => apply(c)}
              aria-pressed={preset === c.key}
              className={`px-3 py-1.5 rounded-full text-sm border font-sans transition-colors ${preset === c.key ? "bg-ais-navy text-white border-ais-navy" : "bg-white text-ais-navy border-ais-silver hover:border-ais-navy"}`}
            >
              {c.label} case
            </button>
          ))}
        </div>
        <div className="grid md:grid-cols-3 gap-6 mb-8">
          <Slider label="2030 AI chip market" value={inputs.market} min={500} max={2000} step={50} unit="" onChange={set("market")} describe={bn} />
          <Slider label="Nvidia revenue share" value={inputs.share} min={20} max={85} step={1} unit="%" onChange={set("share")} />
          <Slider label="Nvidia gross margin" value={inputs.margin} min={60} max={73} step={0.5} unit="%" onChange={set("margin")} />
        </div>
        <div className="grid sm:grid-cols-3 gap-4 font-sans" aria-live="polite">
          <div className="bg-white rounded-lg border border-ais-silver/70 p-4">
            <p className="text-xs uppercase tracking-wider text-ais-slate">Nvidia 2030 AI chip revenue</p>
            <p className="text-2xl font-bold text-ais-navy tabular-nums mt-1">{bn(result.revenue)}</p>
          </div>
          <div className="bg-white rounded-lg border border-ais-silver/70 p-4">
            <p className="text-xs uppercase tracking-wider text-ais-slate">Needed to justify ${priceUsd}</p>
            <p className="text-2xl font-bold text-ais-navy tabular-nums mt-1">{bn(result.required)}</p>
            <p className="text-xs text-ais-gray mt-1">{Math.round(result.neededShare)}% of this market</p>
          </div>
          <div className={`rounded-lg p-4 border ${covers ? "bg-white border-ais-navy" : "bg-white border-[#8C2F39]"}`}>
            <p className="text-xs uppercase tracking-wider text-ais-slate">Verdict</p>
            <p className={`text-lg font-bold mt-1 leading-snug ${covers ? "text-ais-navy" : "text-[#8C2F39]"}`}>
              {covers ? "Covers the current price" : "Falls short of the current price"}
            </p>
            <p className="text-xs text-ais-gray mt-1">{covers ? `${bn(result.revenue - result.required)} of headroom` : `${bn(result.required - result.revenue)} short`}</p>
          </div>
        </div>
        <details className="mt-6 text-sm font-sans text-ais-navy/80">
          <summary className="cursor-pointer text-ais-slate hover:text-ais-navy">How this works</summary>
          <p className="mt-2 leading-relaxed">{model.method}</p>
        </details>
      </section>}
    </div>
  );
}
