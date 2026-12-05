#!/usr/bin/env node
// Renders the static posters for the HF Newsletter 28 web edition chip explorer
// from the same three.js scene the page uses (src/components/web-edition/chips/
// chipScene.js), so the posters always match the live model.
//
//   node scripts/web-edition/render-chip-posters.mjs
//
// Writes public/newsletters/web/hf-28/{gpu-package.webp, asic-package.webp, og.jpg}.
// Needs Playwright with Chromium (npx playwright install chromium). Playwright is
// not a project dependency; the script falls back to a global install.

import { execSync } from "node:child_process";
import { mkdirSync, statSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { createServer } from "vite";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const OUT = path.join(ROOT, "public/newsletters/web/hf-28");
const STAGE_BG = "#F3F6FB";
const POSTER = { width: 1600, height: 1000, quality: 0.82, maxBytes: 150 * 1024 };
const OG = { width: 1200, height: 630, maxBytes: 300 * 1024 };

async function loadPlaywright() {
  let mod;
  try {
    mod = await import("playwright");
  } catch {
    const globalRoot = execSync("npm root -g").toString().trim();
    const req = createRequire(path.join(globalRoot, "noop.js"));
    mod = await import(pathToFileURL(req.resolve("playwright")).href);
  }
  return mod.chromium ? mod : mod.default;
}

const PAGE = `<!doctype html><html><head><meta charset="utf-8"></head>
<body style="margin:0;background:${STAGE_BG}"><div id="stage"></div>
<script type="module">
  import { createChipScene } from "/src/components/web-edition/chips/chipScene.js";
  window.renderChip = ({ model, explode, showLid, width, height, type, quality, azimuth, elevation, margin }) => {
    const el = document.getElementById("stage");
    el.innerHTML = "";
    el.style.width = width + "px";
    el.style.height = height + "px";
    const s = createChipScene(el, { poster: true, background: "${STAGE_BG}", model, explode, showLid, margin });
    s.setView(azimuth, elevation);
    s.renderNow();
    s.renderNow();
    const url = s.canvas.toDataURL(type, quality);
    s.dispose();
    return url;
  };
  window.ready = true;
</script></body></html>`;

const pagePlugin = {
  name: "chip-poster-page",
  configureServer(server) {
    server.middlewares.use((req, res, next) => {
      if (req.url !== "/__chip-posters.html") return next();
      server.transformIndexHtml(req.url, PAGE).then((html) => {
        res.setHeader("Content-Type", "text/html");
        res.end(html);
      }, next);
    });
  },
};

function dataUrlToBuffer(url) {
  return Buffer.from(url.slice(url.indexOf(",") + 1), "base64");
}

const kb = (n) => `${(n / 1024).toFixed(0)} KB`;

async function main() {
  mkdirSync(OUT, { recursive: true });
  const server = await createServer({
    root: ROOT,
    configFile: path.join(ROOT, "vite.config.js"),
    logLevel: "error",
    plugins: [pagePlugin],
    server: { port: 0, strictPort: false, host: "127.0.0.1" },
  });
  await server.listen();
  const address = server.httpServer.address();
  const base = `http://127.0.0.1:${address.port}`;

  const { chromium } = await loadPlaywright();
  const browser = await chromium.launch({
    args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"],
  });
  try {
    const page = await browser.newPage({ viewport: { width: POSTER.width, height: POSTER.height } });
    page.on("pageerror", (e) => console.error("page error:", e.message));
    await page.goto(`${base}/__chip-posters.html`);
    await page.waitForFunction("window.ready === true", null, { timeout: 120000 });

    const view = { azimuth: 32, elevation: 30 };
    for (const model of ["gpu", "asic"]) {
      let quality = POSTER.quality;
      let buf;
      for (;;) {
        const url = await page.evaluate((o) => window.renderChip(o), {
          model,
          explode: 1,
          showLid: false,
          width: POSTER.width,
          height: POSTER.height,
          type: "image/webp",
          quality,
          margin: 1.1,
          ...view,
        });
        if (!url.startsWith("data:image/webp")) throw new Error("This Chromium cannot encode WebP");
        buf = dataUrlToBuffer(url);
        if (buf.length <= POSTER.maxBytes || quality <= 0.6) break;
        quality -= 0.04;
      }
      const file = path.join(OUT, `${model}-package.webp`);
      writeFileSync(file, buf);
      console.log(`${path.relative(ROOT, file)}  ${kb(buf.length)}  (quality ${quality.toFixed(2)})`);
    }

    // Open Graph card: navy text panel on the left, exploded GPU on a light panel on the right.
    const renderW = 640;
    const gpuPng = await page.evaluate((o) => window.renderChip(o), {
      model: "gpu",
      explode: 1,
      showLid: false,
      width: renderW * 2,
      height: OG.height * 2,
      type: "image/png",
      quality: 1,
      margin: 1.16,
      azimuth: 32,
      elevation: 30,
    });
    const og = await browser.newPage({ viewport: { width: OG.width, height: OG.height }, deviceScaleFactor: 1 });
    await og.setContent(`<!doctype html><html><head><meta charset="utf-8"><style>
      html,body{margin:0;width:${OG.width}px;height:${OG.height}px;overflow:hidden}
      .card{display:flex;width:100%;height:100%}
      .left{width:${OG.width - renderW}px;background:#1E3360;color:#fff;box-sizing:border-box;padding:64px 48px 56px 64px;display:flex;flex-direction:column;justify-content:space-between}
      .kicker{font:600 15px/1 Helvetica,Arial,sans-serif;letter-spacing:.14em;text-transform:uppercase;color:#B7C8E8}
      h1{font:400 58px/1.08 Georgia,'Times New Roman',serif;margin:0;letter-spacing:-.01em}
      .rule{width:56px;height:2px;background:#B7C8E8;margin:0 0 22px}
      .line{font:400 19px/1.4 Helvetica,Arial,sans-serif;color:#B7C8E8}
      .right{width:${renderW}px;background:${STAGE_BG};display:flex;align-items:center;justify-content:center}
      .right img{width:${renderW}px;height:${OG.height}px;display:block}
    </style></head><body><div class="card">
      <div class="left">
        <div class="kicker">HF Newsletter 28 &middot; 5 December 2026</div>
        <h1>Can Nvidia keep its customers?</h1>
        <div><div class="rule"></div><div class="line">Hedge Funds newsletter &middot; ESCP Alternative Investment Society</div></div>
      </div>
      <div class="right"><img src="${gpuPng}" alt=""></div>
    </div></body></html>`);
    await og.waitForLoadState("load");
    let q = 86;
    let jpg;
    for (;;) {
      jpg = await og.screenshot({ type: "jpeg", quality: q });
      if (jpg.length <= OG.maxBytes || q <= 60) break;
      q -= 6;
    }
    const ogFile = path.join(OUT, "og.jpg");
    writeFileSync(ogFile, jpg);
    console.log(`${path.relative(ROOT, ogFile)}  ${kb(statSync(ogFile).size)}  (quality ${q})`);
  } finally {
    await browser.close();
    await server.close();
  }
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
