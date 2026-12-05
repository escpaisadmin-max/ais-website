import { useCallback, useEffect, useId, useRef, useState } from "react";

// Lightweight explainer of a weight stationary systolic array (the idea behind a
// TPU's matrix multiply unit), with a small GPU style panel for contrast.
// Plain SVG driven by requestAnimationFrame; no three.js. Server renders a
// meaningful still frame; motion starts only in the browser and only when the
// reader has not asked for reduced motion.

const SANS = "font-[Helvetica,Arial,sans-serif]";
const NAVY = "#1E3360";
const SLATE = "#3E4E62";
const GRAY = "#646464";
const SILVER = "#D9D9D9";
const ICE = "#DBE4F3";

const N = 4; // array is N x N
const B = 3; // activation vectors streamed through
// W[i][j]: weight held by the cell in row i, column j.
const W = [
  [2, 0, 1, 3],
  [1, 3, 0, 2],
  [0, 1, 2, 1],
  [3, 2, 1, 0],
];
// X[b][i]: element i of activation vector b.
const X = [
  [1, 2, 0, 1],
  [2, 1, 1, 0],
  [0, 1, 2, 3],
];
const BATCH_FILL = ["#B7C8E8", "#DBE4F3", "#FFFFFF"];

const START = -1;
const END = B - 1 + N - 1 + N + 1; // last result has landed
const INITIAL = 3; // still frame for the server render and reduced motion
const SPEED = 0.8; // steps per second
const MOVE = 0.5; // share of a step spent moving
const MAC_AT = 0.62; // point in a step where the multiply lands

const partial = (b, j, r) => {
  let s = 0;
  for (let i = 0; i <= Math.min(r, N - 1); i += 1) s += X[b][i] * W[i][j];
  return s;
};
const easeInOut = (x) => (x < 0.5 ? 2 * x * x : 1 - (-2 * x + 2) ** 2 / 2);
const clamp01 = (x) => Math.max(0, Math.min(1, x));

// Layout (SVG units)
const CELL = 70;
const GX = 132;
const GY = 64;
const OUT_Y = GY + N * CELL + 34;
const OUT_ROW = 26;
const VB_W = GX + N * CELL + 64;
const VB_H = OUT_Y + B * OUT_ROW + 12;

function countsAt(t) {
  const done = Math.floor(t) + (t - Math.floor(t) >= MAC_AT ? 1 : 0);
  let macs = 0;
  let fed = 0;
  for (let b = 0; b < B; b += 1) {
    for (let i = 0; i < N; i += 1) {
      if (done >= b + i) fed += 1;
      for (let j = 0; j < N; j += 1) if (done >= b + i + j) macs += 1;
    }
  }
  return { macs, fed };
}

function describe(t) {
  const T = Math.round(t);
  if (T < 0) return "Ready. The weights are loaded into the 16 cells; three input vectors wait on the left.";
  if (T >= END - 1) return "Done. Three output vectors have left the bottom of the array. Each input value was fetched once and reused by four cells.";
  const lit = [];
  for (let b = 0; b < B; b += 1) for (let i = 0; i < N; i += 1) for (let j = 0; j < N; j += 1) if (b + i + j === T) lit.push(1);
  return `Step ${T + 1}: ${lit.length} cell${lit.length === 1 ? "" : "s"} multiply an incoming value by their stored weight and add it to the partial sum passing down.`;
}

function ArrayDiagram({ t, titleId, descId }) {
  const T1 = Math.floor(t);
  const p = t - T1;
  const move = easeInOut(clamp01(p / MOVE));
  const glowAt = T1 + 1;
  const glow = p < MOVE ? 0 : Math.sin(Math.PI * clamp01((p - MOVE) / (1 - MOVE)));
  const macDone = p >= MAC_AT ? 1 : 0;
  const cx = (c) => GX + (c + 0.5) * CELL;
  const cy = (r) => GY + (r + 0.5) * CELL;

  const cells = [];
  for (let i = 0; i < N; i += 1) {
    for (let j = 0; j < N; j += 1) {
      let lit = 0;
      for (let b = 0; b < B; b += 1) if (b + i + j === glowAt) lit = glow;
      cells.push(
        <g key={`c${i}${j}`}>
          <rect
            x={GX + j * CELL + 3}
            y={GY + i * CELL + 3}
            width={CELL - 6}
            height={CELL - 6}
            rx={8}
            fill="#FFFFFF"
            stroke={lit > 0.05 ? NAVY : SILVER}
            strokeWidth={lit > 0.05 ? 1.5 : 1}
          />
          <rect x={GX + j * CELL + 3} y={GY + i * CELL + 3} width={CELL - 6} height={CELL - 6} rx={8} fill={NAVY} opacity={lit * 0.14} />
          <text x={GX + j * CELL + 11} y={GY + i * CELL + 21} fontSize={12.5} fill={lit > 0.3 ? NAVY : GRAY} fontWeight={lit > 0.3 ? 700 : 400}>
            {`w ${W[i][j]}`}
          </text>
        </g>,
      );
    }
  }

  // Activations: vector b, element i sits in column (T - b - i).
  const acts = [];
  for (let b = 0; b < B; b += 1) {
    for (let i = 0; i < N; i += 1) {
      const pos = T1 - b - i + move;
      if (pos < -2.6 || pos > N + 0.6) continue;
      let opacity = 1;
      if (pos < -1.6) opacity = clamp01(pos + 2.6);
      if (pos > N - 1) opacity = clamp01(1 - (pos - (N - 1)) * 1.6);
      if (opacity <= 0) continue;
      const x = cx(pos) - 14;
      const y = cy(i) + 10;
      acts.push(
        <g key={`a${b}${i}`} opacity={opacity}>
          <circle cx={x} cy={y} r={12} fill={BATCH_FILL[b]} stroke={NAVY} strokeWidth={b === 2 ? 1 : 0.6} />
          <text x={x} y={y + 4.5} fontSize={13} textAnchor="middle" fill={NAVY} fontWeight={600}>
            {X[b][i]}
          </text>
        </g>,
      );
    }
  }

  // Partial sums: vector b, column j sits in row (T - b - j); below the array
  // they drop into the output rows.
  const sums = [];
  for (let b = 0; b < B; b += 1) {
    for (let j = 0; j < N; j += 1) {
      const base = T1 - b - j;
      const pos = base + move;
      if (pos < -0.6) continue;
      const opacity = clamp01((pos + 0.6) * 1.6);
      const outY = OUT_Y + b * OUT_ROW + OUT_ROW / 2;
      let y;
      if (pos <= N - 1) y = cy(pos) + 10;
      else y = cy(N - 1) + 10 + (outY - cy(N - 1) - 10) * easeInOut(clamp01(pos - (N - 1)));
      const r = Math.min(base + macDone, N - 1);
      const value = r < 0 ? 0 : partial(b, j, r);
      const x = cx(j) + 15;
      const landed = pos >= N;
      sums.push(
        <g key={`s${b}${j}`} opacity={opacity}>
          <rect x={x - 15} y={y - 10} width={30} height={20} rx={5} fill={landed ? BATCH_FILL[b] : NAVY} stroke={NAVY} strokeWidth={landed ? 1 : 0} />
          <text x={x} y={y + 4.5} fontSize={12.5} textAnchor="middle" fill={landed ? NAVY : "#FFFFFF"} fontWeight={600}>
            {value}
          </text>
        </g>,
      );
    }
  }

  const outRows = [];
  for (let b = 0; b < B; b += 1) {
    const y = OUT_Y + b * OUT_ROW;
    outRows.push(
      <g key={`o${b}`}>
        <circle cx={GX - 22} cy={y + OUT_ROW / 2} r={6} fill={BATCH_FILL[b]} stroke={NAVY} strokeWidth={0.6} />
        <text x={GX - 34} y={y + OUT_ROW / 2 + 4.5} fontSize={12.5} textAnchor="end" fill={SLATE}>
          {`output ${b + 1}`}
        </text>
        {Array.from({ length: N }, (_, j) => (
          <rect key={j} x={cx(j) + 15 - 16} y={y + 2} width={32} height={OUT_ROW - 4} rx={5} fill="none" stroke={SILVER} strokeDasharray="3 3" />
        ))}
      </g>,
    );
  }

  return (
    <svg viewBox={`0 0 ${VB_W} ${VB_H}`} role="img" aria-labelledby={`${titleId} ${descId}`} className={`${SANS} block h-auto w-full`}>
      <title id={titleId}>Systolic array multiplying a matrix, step by step</title>
      <desc id={descId}>
        A four by four grid of multiply accumulate cells. Each cell holds one fixed weight. Input values enter from the left in a
        staggered wave and move one cell to the right each step; partial sums move one cell down each step, gaining one product per
        cell. Finished sums leave at the bottom as outputs. Every input value is read once and reused by all four cells in its row.
      </desc>
      <text x={GX} y={GY - 30} fontSize={12.5} fill={SLATE} letterSpacing="0.04em">
        WEIGHTS STAY IN PLACE
      </text>
      <text x={8} y={GY - 30} fontSize={12.5} fill={SLATE} letterSpacing="0.04em">
        INPUTS
      </text>
      <path d={`M 8 ${GY - 14} H ${GX - 26}`} stroke={GRAY} strokeWidth={1} markerEnd="url(#sa-arrow)" />
      <text x={GX + N * CELL + 12} y={GY + 14} fontSize={12.5} fill={SLATE} letterSpacing="0.04em">
        SUMS
      </text>
      <path d={`M ${GX + N * CELL + 22} ${GY + 26} V ${GY + 120}`} stroke={GRAY} strokeWidth={1} markerEnd="url(#sa-arrow)" />
      <defs>
        <marker id="sa-arrow" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="7" markerHeight="7" orient="auto">
          <path d="M0 0 L8 4 L0 8 z" fill={GRAY} />
        </marker>
      </defs>
      <rect x={GX - 4} y={GY - 4} width={N * CELL + 8} height={N * CELL + 8} rx={12} fill={ICE} opacity={0.35} />
      {cells}
      {outRows}
      {acts}
      {sums}
    </svg>
  );
}

function GpuPanel({ t, titleId }) {
  const T1 = Math.floor(t);
  const p = t - T1;
  const lanes = 8;
  const read = p < 0.5;
  const k = read ? easeInOut(clamp01(p / 0.5)) : easeInOut(clamp01((p - 0.5) / 0.5));
  const active = T1 >= 0 && T1 < END - 1;
  const bx = 16;
  const bw = 248;
  return (
    <svg viewBox="0 0 280 150" role="img" aria-labelledby={titleId} className={`${SANS} block h-auto w-full`}>
      <title id={titleId}>
        GPU style: each thread reads its operands from registers or shared memory and writes its result back every step
      </title>
      <rect x={bx} y={10} width={bw} height={26} rx={6} fill={ICE} stroke={SILVER} />
      <text x={bx + bw / 2} y={27} fontSize={11} textAnchor="middle" fill={NAVY}>
        Registers / shared memory
      </text>
      {Array.from({ length: lanes }, (_, l) => {
        const x = bx + 14 + l * ((bw - 28) / (lanes - 1));
        const y0 = 40;
        const y1 = 104;
        const dotY = read ? y0 + (y1 - y0) * k : y1 - (y1 - y0) * k;
        return (
          <g key={l}>
            <line x1={x} y1={y0} x2={x} y2={y1} stroke={SILVER} strokeWidth={1} />
            {active && (
              <>
                <circle cx={x - (read ? 3 : 0)} cy={dotY} r={3.2} fill={read ? NAVY : "#9FB5E0"} />
                {read && <circle cx={x + 3} cy={dotY} r={3.2} fill={NAVY} />}
              </>
            )}
            <rect x={x - 11} y={y1} width={22} height={22} rx={4} fill="#FFFFFF" stroke={NAVY} strokeWidth={1} />
            <text x={x} y={y1 + 15} fontSize={9.5} textAnchor="middle" fill={NAVY}>
              ×+
            </text>
          </g>
        );
      })}
      <text x={bx} y={144} fontSize={10.5} fill={GRAY}>
        {read ? "Each thread reads two operands" : "and writes its result back"}
      </text>
    </svg>
  );
}

function Btn({ children, ...rest }) {
  return (
    <button
      type="button"
      {...rest}
      className="h-9 rounded-full border border-ais-silver bg-white px-3.5 text-sm text-ais-navy transition-colors hover:bg-ais-ice focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ais-navy disabled:opacity-40"
    >
      {children}
    </button>
  );
}

export default function SystolicArray({ className = "" }) {
  const uid = useId().replace(/:/g, "");
  const [t, setT] = useState(INITIAL);
  const [playing, setPlaying] = useState(false);
  const rootRef = useRef(null);
  const tRef = useRef(INITIAL);
  const [tweenTo, setTweenTo] = useState(null);
  const holdUntil = useRef(0);
  const userPaused = useRef(false);
  const reduced = useRef(true);

  const setTime = useCallback((v) => {
    tRef.current = v;
    setT(v);
  }, []);

  // Animation loop: runs only while playing or while a single step tweens.
  useEffect(() => {
    if (!playing && tweenTo === null) return undefined;
    let last = performance.now();
    let id = 0;
    const frame = (now) => {
      const dt = Math.min(0.1, (now - last) / 1000);
      last = now;
      if (tweenTo !== null) {
        const next = Math.min(tweenTo, tRef.current + dt * 1.6);
        setTime(next);
        if (next >= tweenTo) {
          setTweenTo(null);
          return;
        }
      } else if (tRef.current >= END) {
        if (!holdUntil.current) holdUntil.current = now + 1600;
        if (now >= holdUntil.current) {
          holdUntil.current = 0;
          setTime(START);
        }
      } else setTime(Math.min(END, tRef.current + dt * SPEED));
      id = requestAnimationFrame(frame);
    };
    id = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(id);
  }, [playing, tweenTo, setTime]);

  // Autoplay while on screen, unless the reader prefers reduced motion or paused.
  useEffect(() => {
    const el = rootRef.current;
    if (!el || typeof window === "undefined") return undefined;
    reduced.current = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;
    if (reduced.current) return undefined;
    const io = new IntersectionObserver(
      (entries) => {
        const vis = entries.some((e) => e.isIntersecting);
        if (!userPaused.current) setPlaying(vis && document.visibilityState === "visible");
      },
      { threshold: 0.25 },
    );
    io.observe(el);
    const onVis = () => {
      if (document.visibilityState !== "visible") setPlaying(false);
    };
    document.addEventListener("visibilitychange", onVis);
    return () => {
      io.disconnect();
      document.removeEventListener("visibilitychange", onVis);
    };
  }, []);

  const togglePlay = () => {
    userPaused.current = playing;
    setTweenTo(null);
    if (!playing && tRef.current >= END) setTime(START);
    setPlaying(!playing);
  };
  const stepBy = (d) => {
    userPaused.current = true;
    setPlaying(false);
    const base = d > 0 ? Math.floor(tRef.current + 1e-6) : Math.ceil(tRef.current - 1e-6);
    const to = Math.max(START, Math.min(END, base + d));
    if (d > 0 && !reduced.current) {
      setTime(base + 1e-4);
      setTweenTo(to);
    } else {
      setTweenTo(null);
      setTime(to);
    }
  };
  const restart = () => {
    setTweenTo(null);
    holdUntil.current = 0;
    setTime(START);
  };

  const { macs, fed } = countsAt(t);
  const fetchedSystolic = fed + N * N; // inputs fed in, plus the 16 weights loaded once
  const fetchedPerThread = macs * 2; // two operand reads per multiply
  const statusText = describe(t);

  return (
    <figure ref={rootRef} className={`text-ais-navy ${className}`}>
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1.55fr)_minmax(0,1fr)] lg:gap-10">
        <div className="rounded-2xl border border-ais-silver/70 bg-white p-3 sm:p-5">
          <ArrayDiagram t={t} titleId={`${uid}-t`} descId={`${uid}-d`} />
          <div className={`${SANS} mt-3 flex flex-wrap items-center gap-2`}>
            <Btn onClick={togglePlay} aria-label={playing ? "Pause animation" : "Play animation"}>
              {playing ? "Pause" : "Play"}
            </Btn>
            <Btn onClick={() => stepBy(-1)} aria-label="Step back" disabled={t <= START}>
              {"← Step"}
            </Btn>
            <Btn onClick={() => stepBy(1)} aria-label="Step forward" disabled={t >= END}>
              {"Step →"}
            </Btn>
            <Btn onClick={restart} aria-label="Restart from the beginning">
              Restart
            </Btn>
          </div>
          <p className={`${SANS} mt-3 min-h-[2.75rem] text-sm leading-snug text-ais-slate`} aria-live={playing ? "off" : "polite"}>
            {statusText}
          </p>
        </div>

        <div className="flex flex-col gap-5">
          <div>
            <p className={`${SANS} text-[11px] uppercase tracking-[0.08em] text-ais-gray`}>For contrast</p>
            <div className="mt-2 rounded-2xl border border-ais-silver/70 bg-white p-3">
              <GpuPanel t={t} titleId={`${uid}-g`} />
            </div>
          </div>
          <dl className={`${SANS} grid grid-cols-2 gap-x-4 gap-y-3 border-t border-ais-silver pt-4 text-sm`}>
            <div>
              <dt className="text-xs text-ais-gray">Multiplications so far</dt>
              <dd className="font-serif text-2xl tabular-nums text-ais-navy">{macs}</dd>
            </div>
            <div />
            <div>
              <dt className="text-xs text-ais-gray">Values fed into the array</dt>
              <dd className="font-serif text-2xl tabular-nums text-ais-navy">{fetchedSystolic}</dd>
            </div>
            <div>
              <dt className="text-xs text-ais-gray">Operand reads if every multiply were its own thread</dt>
              <dd className="font-serif text-2xl tabular-nums text-ais-slate">{fetchedPerThread}</dd>
            </div>
          </dl>
          <p className={`${SANS} text-xs leading-relaxed text-ais-gray`}>
            Toy example: 3 inputs of 4 values against a 4 x 4 weight grid (48 multiplications). Real matrix units are 128 x 128 or
            256 x 256 cells, so the reuse is far larger.
          </p>
        </div>
      </div>
      <figcaption className="mt-5 max-w-3xl font-serif text-[15px] leading-relaxed text-ais-slate">
        <strong className="font-semibold text-ais-navy">How a systolic array saves trips to memory.</strong> The weights sit inside
        the grid. Each input value is read once, then handed from cell to cell along its row, so all four cells reuse it; partial sums
        flow down each column and only the finished results leave the array. A GPU runs the same maths as many independent threads,
        each reading its operands from registers or shared memory and writing results back. That is more flexible, but it moves more
        data per multiplication, which is the trade custom AI chips exploit.
      </figcaption>
    </figure>
  );
}
