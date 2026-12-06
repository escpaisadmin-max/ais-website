import { useCallback, useEffect, useId, useRef, useState } from "react";
import { MODELS, MODEL_ORDER, STAGE_BG } from "./chipData.js";

// Interactive exploded view of an AI accelerator package, GPU style vs TPU style.
//
// Server render and first paint: a poster image, the model toggle and the full
// part list as real HTML (for crawlers and readers without WebGL). three.js is
// fetched with a dynamic import only once the stage is near the viewport and the
// browser is idle or the reader has interacted, then the canvas fades in over
// the poster. If WebGL is missing the poster stays and the toggle swaps posters.

const SANS = "font-[Helvetica,Arial,sans-serif]";

function hasWebGL() {
  try {
    const c = document.createElement("canvas");
    return Boolean(c.getContext("webgl2") || c.getContext("webgl"));
  } catch {
    return false;
  }
}

export default function ChipExplorer({ defaultModel = "gpu", className = "" }) {
  const uid = useId();
  const [model, setModel] = useState(MODELS[defaultModel] ? defaultModel : "gpu");
  const [explode, setExplode] = useState(1);
  const [showLid, setShowLid] = useState(false);
  const [hovered, setHovered] = useState(null);
  const [selected, setSelected] = useState(null);
  const [status, setStatus] = useState("poster"); // poster | loading | ready | unavailable

  const stageRef = useRef(null);
  const hostRef = useRef(null);
  const labelRef = useRef(null);
  const sceneRef = useRef(null);
  const latest = useRef({ model, explode, showLid });
  useEffect(() => {
    latest.current = { model, explode, showLid };
  }, [model, explode, showLid]);

  const active = hovered ?? selected;
  const current = MODELS[model];
  const activePart = current.parts.find((p) => p.id === active) ?? null;

  const positionLabel = useCallback((p) => {
    const el = labelRef.current;
    if (!el) return;
    if (!p) {
      el.style.opacity = "0";
      return;
    }
    el.style.opacity = "1";
    el.style.transform = `translate(${Math.round(p.x)}px, ${Math.round(p.y)}px) translate(-50%, calc(-100% - 10px))`;
  }, []);

  // Lazy load three.js: near the viewport, then on idle or first interaction.
  useEffect(() => {
    const stage = stageRef.current;
    if (!stage || typeof window === "undefined") return undefined;
    let cancelled = false;
    let scene = null;
    let idleId = null;
    let visible = false;
    const reduce = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;
    const events = ["pointerdown", "keydown", "touchstart", "wheel", "scroll"];

    const syncActive = () => scene?.setActive(visible && document.visibilityState === "visible");

    const load = async () => {
      events.forEach((e) => window.removeEventListener(e, load, true));
      if (idleId !== null) {
        if (window.cancelIdleCallback) window.cancelIdleCallback(idleId);
        else clearTimeout(idleId);
        idleId = null;
      }
      if (cancelled || sceneRef.current) return;
      if (!hasWebGL()) {
        setStatus("unavailable");
        return;
      }
      setStatus("loading");
      try {
        const mod = await import("./chipScene.js");
        if (cancelled || !hostRef.current) return;
        const s = latest.current;
        scene = mod.createChipScene(hostRef.current, {
          model: s.model,
          explode: s.explode,
          showLid: s.showLid,
          reducedMotion: reduce,
          onHover: (id) => setHovered(id),
          onSelect: (id) => setSelected(id),
          onLabel: positionLabel,
        });
        sceneRef.current = scene;
        scene.renderNow();
        setStatus("ready");
        syncActive();
      } catch {
        if (!cancelled) setStatus("unavailable");
      }
    };

    const arm = () => {
      events.forEach((e) => window.addEventListener(e, load, { capture: true, passive: true, once: true }));
      idleId = window.requestIdleCallback ? window.requestIdleCallback(load, { timeout: 2500 }) : setTimeout(load, 1200);
    };

    const nearObserver = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          nearObserver.disconnect();
          arm();
        }
      },
      { rootMargin: "200px" },
    );
    nearObserver.observe(stage);

    // Pause rendering when off screen or when the tab is hidden.
    const viewObserver = new IntersectionObserver((entries) => {
      visible = entries.some((e) => e.isIntersecting);
      syncActive();
    });
    viewObserver.observe(stage);
    document.addEventListener("visibilitychange", syncActive);

    return () => {
      cancelled = true;
      nearObserver.disconnect();
      viewObserver.disconnect();
      document.removeEventListener("visibilitychange", syncActive);
      events.forEach((e) => window.removeEventListener(e, load, true));
      if (idleId !== null) {
        if (window.cancelIdleCallback) window.cancelIdleCallback(idleId);
        else clearTimeout(idleId);
      }
      scene?.dispose();
      sceneRef.current = null;
    };
  }, [positionLabel]);

  useEffect(() => {
    sceneRef.current?.setModel(model);
  }, [model, status]);
  useEffect(() => {
    sceneRef.current?.setExplode(explode);
  }, [explode, status]);
  useEffect(() => {
    sceneRef.current?.setShowLid(showLid);
  }, [showLid, status]);
  useEffect(() => {
    sceneRef.current?.setHighlight(active);
    if (!active) positionLabel(null);
  }, [active, status, positionLabel]);

  const chooseModel = (id) => {
    setModel(id);
    setHovered(null);
    setSelected(null);
  };

  const ready = status === "ready";
  const sliderId = `${uid}-explode`;
  const listId = `${uid}-parts`;

  return (
    <div className={`text-ais-navy ${className}`}>
      <div className="grid gap-8 lg:grid-cols-[minmax(0,1.65fr)_minmax(0,1fr)] lg:gap-10">
        <div className="lg:sticky lg:top-24 lg:self-start">
          <div
            role="group"
            aria-label="Choose a chip design"
            className={`${SANS} mb-4 grid w-full grid-cols-2 gap-1 rounded-2xl border border-ais-silver bg-white p-1 sm:inline-grid sm:w-auto`}
          >
            {MODEL_ORDER.map((id) => {
              const on = id === model;
              return (
                <button
                  key={id}
                  type="button"
                  aria-pressed={on}
                  aria-controls={listId}
                  onClick={() => chooseModel(id)}
                  className={`rounded-xl px-3 py-2 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ais-navy sm:px-4 ${
                    on ? "bg-ais-navy text-white" : "text-ais-navy hover:bg-ais-ice"
                  }`}
                >
                  <span className="block text-sm font-medium leading-tight">{MODELS[id].label}</span>
                  <span className={`block text-[11.5px] leading-tight ${on ? "text-ais-periwinkle" : "text-ais-gray"}`}>
                    {MODELS[id].styleNote}
                  </span>
                </button>
              );
            })}
          </div>

          <div
            ref={stageRef}
            className="relative aspect-[4/3] w-full overflow-hidden rounded-2xl border border-ais-silver/70 sm:aspect-[16/10]"
            style={{ backgroundColor: STAGE_BG }}
          >
            <img
              src={current.poster}
              alt={current.posterAlt}
              width={1600}
              height={1000}
              loading="lazy"
              decoding="async"
              className={`absolute inset-0 h-full w-full object-contain transition-opacity duration-500 ${ready ? "opacity-0" : "opacity-100"}`}
            />
            <div
              ref={hostRef}
              aria-hidden="true"
              className={`absolute inset-0 transition-opacity duration-700 ease-out ${ready ? "opacity-100" : "opacity-0"}`}
            />
            <div
              ref={labelRef}
              aria-hidden="true"
              className={`${SANS} pointer-events-none absolute left-0 top-0 whitespace-nowrap rounded-md border border-ais-silver bg-white/95 px-2.5 py-1 text-xs font-medium text-ais-navy shadow-sm transition-opacity duration-150`}
              style={{ opacity: 0 }}
            >
              {activePart?.name}
            </div>
            <p
              className={`${SANS} pointer-events-none absolute bottom-2.5 left-3 text-[10.5px] uppercase tracking-[0.08em] text-ais-gray sm:bottom-3 sm:text-[11px]`}
            >
              Illustrative, not to scale
            </p>
          </div>

          <div className={`${SANS} mt-4 text-sm text-ais-slate`}>
            <div className="flex items-center gap-3">
              <label htmlFor={sliderId} className="shrink-0 font-medium text-ais-navy">
                Explode
              </label>
              <span aria-hidden="true" className="hidden text-xs text-ais-gray sm:inline">
                Assembled
              </span>
              <input
                id={sliderId}
                type="range"
                min={0}
                max={1}
                step={0.01}
                value={explode}
                disabled={status === "unavailable"}
                aria-valuetext={explode < 0.05 ? "Assembled" : explode > 0.95 ? "Fully exploded" : `${Math.round(explode * 100)}% exploded`}
                onChange={(e) => setExplode(Number(e.target.value))}
                className="h-1.5 min-w-0 flex-1 cursor-pointer accent-[#1E3360] disabled:cursor-not-allowed disabled:opacity-40"
              />
              <span aria-hidden="true" className="hidden text-xs text-ais-gray sm:inline">
                Exploded
              </span>
            </div>
            <div className="mt-3 flex flex-wrap items-center gap-2">
              {model === "gpu" && (
                <button
                  type="button"
                  aria-pressed={showLid}
                  disabled={status === "unavailable"}
                  onClick={() => setShowLid((v) => !v)}
                  className={`h-9 rounded-full border px-3.5 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ais-navy disabled:opacity-40 ${
                    showLid ? "border-ais-navy bg-ais-navy text-white" : "border-ais-silver bg-white text-ais-navy hover:bg-ais-ice"
                  }`}
                >
                  {showLid ? "Hide lid" : "Show lid"}
                </button>
              )}
              <div className="ml-auto flex gap-1.5" role="group" aria-label="View">
                {[
                  { label: "Zoom in", text: "+", act: () => sceneRef.current?.zoom(1) },
                  { label: "Zoom out", text: "\u2212", act: () => sceneRef.current?.zoom(-1) },
                  { label: "Reset view", text: "Reset", act: () => sceneRef.current?.resetView() },
                ].map((b) => (
                  <button
                    key={b.label}
                    type="button"
                    aria-label={b.label}
                    onClick={b.act}
                    disabled={!ready}
                    className="h-9 min-w-9 rounded-full border border-ais-silver bg-white px-3 text-ais-navy transition-colors hover:bg-ais-ice focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ais-navy disabled:opacity-40"
                  >
                    {b.text}
                  </button>
                ))}
              </div>
            </div>
          </div>
          <p className={`${SANS} mt-2 text-xs text-ais-gray`} aria-live="polite">
            {status === "unavailable"
              ? "3D view unavailable in this browser, so a still image is shown. The part list describes every component."
              : status === "loading"
                ? "Loading the 3D model…"
                : "Drag sideways to rotate. Hover or tap a part, or pick one from the list, to highlight it."}
          </p>
        </div>

        <div id={listId}>
          {MODEL_ORDER.map((id) => {
            const m = MODELS[id];
            const shown = id === model;
            return (
              <section key={id} hidden={!shown} aria-label={`Parts of the ${m.longLabel}`}>
                <h3 className="font-serif text-xl leading-snug text-ais-navy">{m.longLabel}</h3>
                <p className="mt-2 font-serif text-[15px] leading-relaxed text-ais-slate">{m.summary}</p>
                <dl className="mt-5 border-b border-ais-silver">
                  {m.parts.map((part, i) => {
                    const on = shown && active === part.id;
                    return (
                      <div
                        key={part.id}
                        onMouseEnter={() => setHovered(part.id)}
                        onMouseLeave={() => setHovered(null)}
                        className={`relative border-t border-ais-silver py-3 pl-4 pr-2 transition-colors ${on ? "bg-ais-ice/45" : ""}`}
                      >
                        <span
                          aria-hidden="true"
                          className={`absolute left-0 top-3 bottom-3 w-[3px] rounded-full transition-colors ${on ? "bg-ais-navy" : "bg-transparent"}`}
                        />
                        <dt>
                          <button
                            type="button"
                            aria-pressed={selected === part.id}
                            onFocus={() => setHovered(part.id)}
                            onBlur={() => setHovered(null)}
                            onClick={() => setSelected((s) => (s === part.id ? null : part.id))}
                            className="flex w-full items-baseline gap-3 text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ais-navy"
                          >
                            <span className={`${SANS} w-5 shrink-0 text-[11px] tabular-nums text-ais-gray`}>
                              {String(i + 1).padStart(2, "0")}
                            </span>
                            <span className="font-serif text-[17px] leading-snug text-ais-navy">{part.name}</span>
                          </button>
                        </dt>
                        <dd className={`${SANS} mt-1 pl-8 text-[14px] leading-relaxed text-ais-slate`}>{part.description}</dd>
                      </div>
                    );
                  })}
                </dl>
              </section>
            );
          })}
          <p className={`${SANS} mt-3 text-xs text-ais-gray`}>
            Illustrative, not to scale. Generic layouts drawn for explanation, not traced from any real chip.
          </p>
        </div>
      </div>
    </div>
  );
}
