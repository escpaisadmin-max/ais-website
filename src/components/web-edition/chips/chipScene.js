// Procedural three.js model of two AI accelerator packages (GPU style and TPU style
// ASIC). Loaded only through dynamic import() from ChipExplorer, so three.js stays
// out of the main bundle. Also used by scripts/web-edition/render-chip-posters.mjs
// to render the static posters, so the posters always match the live model.
//
// Illustrative, not to scale. No logos or trademarks are drawn.

import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";

const NAVY = "#1E3360";
const HIGHLIGHT = new THREE.Color("#9FB5E0"); // periwinkle, a touch deeper so it reads on dark silicon

// Vertical gap per layer at full explode, in scene units.
const LAYER_GAP = { substrate: 0, interposer: 1.5, silicon: 3.1, lid: 5.6 };

const SUB_H = 0.3;
const INT_H = 0.1;
const DIE_H = 0.2;
const HBM_H = 0.34;

/* ------------------------------------------------------------------ */
/* Canvas textures                                                     */
/* ------------------------------------------------------------------ */

function makeCanvas(w, h) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  return [c, c.getContext("2d")];
}

function toTexture(canvas, { anisotropy = 4 } = {}) {
  const t = new THREE.CanvasTexture(canvas);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = anisotropy;
  t.needsUpdate = true;
  return t;
}

// Small deterministic PRNG so textures are identical on every load and in posters.
function rng(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function speckle(ctx, w, h, amount, alpha, seed, light = true) {
  const r = rng(seed);
  for (let i = 0; i < amount; i += 1) {
    const v = light ? 255 : 0;
    ctx.fillStyle = `rgba(${v},${v},${v},${alpha * r()})`;
    ctx.fillRect(r() * w, r() * h, 1 + r() * 1.5, 1 + r() * 1.5);
  }
}

// GPU die: many identical streaming multiprocessors arranged in clusters, an L2
// band through the middle, memory interfaces on the long edges and the die to die
// interface on the inner edge.
function gpuDieTexture(mirror) {
  const W = 1024;
  const H = 920;
  const [c, ctx] = makeCanvas(W, H);
  ctx.fillStyle = "#1c2027";
  ctx.fillRect(0, 0, W, H);
  speckle(ctx, W, H, 9000, 0.05, 7);

  const edge = 46;
  // Memory interface strips along top and bottom edges (face the HBM rows).
  for (const y of [10, H - edge + 6]) {
    ctx.fillStyle = "#2a2f38";
    ctx.fillRect(40, y, W - 80, edge - 16);
    ctx.fillStyle = "rgba(190,198,212,0.22)";
    for (let x = 48; x < W - 48; x += 7) ctx.fillRect(x, y + 4, 3, edge - 24);
  }
  // Die to die interface on the inner edge.
  const dx = mirror ? 8 : W - 34;
  ctx.fillStyle = "#2d323c";
  ctx.fillRect(dx, 90, 26, H - 180);
  ctx.fillStyle = "rgba(200,170,120,0.35)";
  for (let y = 96; y < H - 96; y += 6) ctx.fillRect(dx + 4, y, 18, 2);

  // L2 cache band.
  const l2y = H / 2 - 34;
  ctx.fillStyle = "#262b33";
  ctx.fillRect(60, l2y, W - 120, 68);
  ctx.fillStyle = "rgba(170,180,196,0.16)";
  for (let x = 64; x < W - 64; x += 5) for (let y = l2y + 4; y < l2y + 64; y += 5) ctx.fillRect(x, y, 3, 3);

  // SM clusters: 4 x 2 clusters, each 3 x 4 SMs => 96 tiles per die (illustrative).
  const areaX0 = mirror ? 54 : 30;
  const areaX1 = mirror ? W - 30 : W - 54;
  const halves = [
    [edge + 18, l2y - 14],
    [l2y + 82, H - edge - 18],
  ];
  const clustersX = 4;
  const smX = 3;
  const smY = 4;
  const cgap = 16;
  const cw = (areaX1 - areaX0 - cgap * (clustersX - 1)) / clustersX;
  for (const [y0, y1] of halves) {
    const ch = y1 - y0;
    for (let k = 0; k < clustersX; k += 1) {
      const cx = areaX0 + k * (cw + cgap);
      ctx.fillStyle = "#14171c";
      ctx.fillRect(cx - 3, y0 - 3, cw + 6, ch + 6);
      const sw = (cw - (smX - 1) * 5) / smX;
      const sh = (ch - (smY - 1) * 5) / smY;
      for (let i = 0; i < smX; i += 1) {
        for (let j = 0; j < smY; j += 1) {
          const x = cx + i * (sw + 5);
          const y = y0 + j * (sh + 5);
          ctx.fillStyle = "#2b313b";
          ctx.fillRect(x, y, sw, sh);
          // four tensor core blocks per SM
          const tw = (sw - 14) / 2;
          const th = (sh - 26) / 2;
          ctx.fillStyle = "#3a414d";
          ctx.fillRect(x + 4, y + 4, tw, th);
          ctx.fillRect(x + 10 + tw, y + 4, tw, th);
          ctx.fillRect(x + 4, y + 10 + th, tw, th);
          ctx.fillRect(x + 10 + tw, y + 10 + th, tw, th);
          // register file / shared memory strip
          ctx.fillStyle = "rgba(160,172,190,0.28)";
          for (let s = x + 4; s < x + sw - 4; s += 4) ctx.fillRect(s, y + sh - 12, 2, 8);
        }
      }
    }
  }
  return toTexture(c);
}

function asicDieTexture() {
  const W = 1024;
  const [c, ctx] = makeCanvas(W, W);
  ctx.fillStyle = "#1c2027";
  ctx.fillRect(0, 0, W, W);
  speckle(ctx, W, W, 9000, 0.05, 11);
  // Interconnect fabric between blocks: faint routing grid.
  ctx.strokeStyle = "rgba(150,160,176,0.08)";
  ctx.lineWidth = 1;
  for (let x = 0; x < W; x += 12) {
    ctx.beginPath();
    ctx.moveTo(x + 0.5, 0);
    ctx.lineTo(x + 0.5, W);
    ctx.stroke();
  }
  // Memory interfaces on the left and right edges (face the HBM columns).
  for (const x of [10, W - 40]) {
    ctx.fillStyle = "#2a2f38";
    ctx.fillRect(x, 120, 30, W - 240);
    ctx.fillStyle = "rgba(190,198,212,0.22)";
    for (let y = 128; y < W - 128; y += 7) ctx.fillRect(x + 4, y, 22, 3);
  }
  // On-chip SRAM blocks around the cores (illustrative).
  ctx.fillStyle = "#262b33";
  ctx.fillRect(60, 120, 904, 40);
  ctx.fillRect(60, W - 160, 904, 40);
  ctx.fillStyle = "rgba(170,180,196,0.16)";
  for (const y0 of [124, W - 156]) for (let x = 64; x < 960; x += 5) for (let y = y0; y < y0 + 32; y += 5) ctx.fillRect(x, y, 3, 3);
  return toTexture(c);
}

function gridTexture({ cells = 16, base = "#2c323c", line = "rgba(214,222,236,0.7)", frame = "#555e6d", size = 512 }) {
  const [c, ctx] = makeCanvas(size, size);
  ctx.fillStyle = frame;
  ctx.fillRect(0, 0, size, size);
  const m = 14;
  ctx.fillStyle = base;
  ctx.fillRect(m, m, size - 2 * m, size - 2 * m);
  const step = (size - 2 * m) / cells;
  for (let i = 0; i < cells; i += 1) {
    for (let j = 0; j < cells; j += 1) {
      ctx.fillStyle = (i + j) % 2 ? "#434b5a" : "#3a414e";
      ctx.fillRect(m + i * step + 2, m + j * step + 2, step - 4, step - 4);
    }
  }
  ctx.strokeStyle = line;
  ctx.lineWidth = 1.2;
  for (let i = 0; i <= cells; i += 1) {
    const p = m + i * step;
    ctx.beginPath();
    ctx.moveTo(p, m);
    ctx.lineTo(p, size - m);
    ctx.moveTo(m, p);
    ctx.lineTo(size - m, p);
    ctx.stroke();
  }
  return toTexture(c);
}

function laneTexture({ lanes = 16, base = "#2b313b", lane = "#3b4350", w = 128, h = 512, horizontal = false }) {
  const [c, ctx] = makeCanvas(w, h);
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = lane;
  if (horizontal) {
    const step = h / lanes;
    for (let i = 0; i < lanes; i += 1) ctx.fillRect(6, i * step + 2, w - 12, step - 4);
  } else {
    const step = w / lanes;
    for (let i = 0; i < lanes; i += 1) ctx.fillRect(i * step + 1.5, 6, step - 3, h - 12);
  }
  ctx.fillStyle = "rgba(200,210,226,0.18)";
  for (let y = 10; y < h - 10; y += 9) ctx.fillRect(4, y, w - 8, 1);
  return toTexture(c);
}

function stripeTexture({ count, base = "#3b414b", stripe = "#b79c66", w = 512, h = 64 }) {
  const [c, ctx] = makeCanvas(w, h);
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = stripe;
  const step = w / count;
  for (let i = 0; i < count; i += 1) ctx.fillRect(i * step + step * 0.22, h * 0.18, step * 0.56, h * 0.64);
  return toTexture(c);
}

// HBM side: eight DRAM layers on a base logic die, with thin bond lines between.
function hbmSideTexture() {
  const [c, ctx] = makeCanvas(64, 256);
  ctx.fillStyle = "#3a3f48";
  ctx.fillRect(0, 0, 64, 256);
  const layers = 9;
  const step = 256 / layers;
  for (let i = 0; i < layers; i += 1) {
    const base = i === layers - 1;
    ctx.fillStyle = base ? "#555c67" : i % 2 ? "#6f7682" : "#6a717d";
    ctx.fillRect(0, i * step + 2.2, 64, step - 3.2);
  }
  return toTexture(c, { anisotropy: 2 });
}

function hbmTopTexture() {
  const [c, ctx] = makeCanvas(256, 256);
  ctx.fillStyle = "#5b616c";
  ctx.fillRect(0, 0, 256, 256);
  speckle(ctx, 256, 256, 2500, 0.06, 23);
  ctx.strokeStyle = "rgba(230,235,242,0.18)";
  ctx.lineWidth = 3;
  ctx.strokeRect(6, 6, 244, 244);
  return toTexture(c, { anisotropy: 2 });
}

// Interposer: muted grey silicon with fine routing and microbump fields where the
// dies and memory sit. `rects` are footprints in interposer UV space (0..1).
function interposerTexture(rects, { bundles = [] } = {}) {
  const S = 1024;
  const [c, ctx] = makeCanvas(S, S);
  ctx.fillStyle = "#858b94";
  ctx.fillRect(0, 0, S, S);
  speckle(ctx, S, S, 6000, 0.05, 31, false);
  // fine routing everywhere
  ctx.strokeStyle = "rgba(70,78,90,0.13)";
  ctx.lineWidth = 1;
  for (let y = 0; y < S; y += 6) {
    ctx.beginPath();
    ctx.moveTo(0, y + 0.5);
    ctx.lineTo(S, y + 0.5);
    ctx.stroke();
  }
  // bundles of routing between footprints
  ctx.strokeStyle = "rgba(60,68,82,0.32)";
  for (const [x0, y0, x1, y1, n] of bundles) {
    for (let i = 0; i < n; i += 1) {
      const o = (i - n / 2) * 4;
      ctx.beginPath();
      if (Math.abs(x1 - x0) > Math.abs(y1 - y0)) {
        ctx.moveTo(x0 * S, y0 * S + o);
        ctx.lineTo(x1 * S, y1 * S + o);
      } else {
        ctx.moveTo(x0 * S + o, y0 * S);
        ctx.lineTo(x1 * S + o, y1 * S);
      }
      ctx.stroke();
    }
  }
  // microbump fields
  for (const [u0, v0, u1, v1] of rects) {
    const x0 = u0 * S;
    const y0 = v0 * S;
    const x1 = u1 * S;
    const y1 = v1 * S;
    ctx.fillStyle = "#737983";
    ctx.fillRect(x0, y0, x1 - x0, y1 - y0);
    ctx.fillStyle = "rgba(214,219,227,0.7)";
    for (let x = x0 + 5; x < x1 - 3; x += 7) for (let y = y0 + 5; y < y1 - 3; y += 7) ctx.fillRect(x, y, 2.6, 2.6);
    ctx.strokeStyle = "rgba(50,58,70,0.45)";
    ctx.lineWidth = 2;
    ctx.strokeRect(x0, y0, x1 - x0, y1 - y0);
  }
  return toTexture(c, { anisotropy: 8 });
}

// Substrate: navy tinted laminate, gold pad rows at the edges, bump field under the
// interposer.
function substrateTexture(w, d, intW, intD) {
  const S = 1024;
  const H = Math.round((S * d) / w);
  const [c, ctx] = makeCanvas(S, H);
  ctx.fillStyle = "#37435a";
  ctx.fillRect(0, 0, S, H);
  speckle(ctx, S, H, 14000, 0.05, 41);
  speckle(ctx, S, H, 6000, 0.08, 43, false);
  // gold pad rows around the edge
  ctx.fillStyle = "#b39b67";
  const m = 18;
  for (let x = m; x < S - m; x += 13) {
    ctx.fillRect(x, 8, 7, 7);
    ctx.fillRect(x, H - 15, 7, 7);
  }
  for (let y = m; y < H - m; y += 13) {
    ctx.fillRect(8, y, 7, 7);
    ctx.fillRect(S - 15, y, 7, 7);
  }
  // C4 bump field under the interposer
  const iw = (intW / w) * S;
  const ih = (intD / d) * H;
  const ix = (S - iw) / 2;
  const iy = (H - ih) / 2;
  ctx.fillStyle = "#2d374b";
  ctx.fillRect(ix - 6, iy - 6, iw + 12, ih + 12);
  ctx.fillStyle = "rgba(200,190,160,0.55)";
  for (let x = ix + 4; x < ix + iw - 2; x += 9) for (let y = iy + 4; y < iy + ih - 2; y += 9) ctx.fillRect(x, y, 3.5, 3.5);
  // faint silkscreen outline (generic, no text)
  ctx.strokeStyle = "rgba(220,226,236,0.22)";
  ctx.lineWidth = 2;
  ctx.strokeRect(ix - 22, iy - 22, iw + 44, ih + 44);
  return toTexture(c, { anisotropy: 8 });
}

function contactShadowTexture() {
  const [c, ctx] = makeCanvas(256, 256);
  const g = ctx.createRadialGradient(128, 128, 10, 128, 128, 128);
  g.addColorStop(0, "rgba(20,32,60,0.5)");
  g.addColorStop(0.45, "rgba(20,32,60,0.28)");
  g.addColorStop(1, "rgba(20,32,60,0)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 256, 256);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

/* ------------------------------------------------------------------ */
/* Materials                                                           */
/* ------------------------------------------------------------------ */

function silicon(map, { color = "#ffffff", sheen = 0.7 } = {}) {
  const m = new THREE.MeshPhysicalMaterial({
    color,
    map,
    roughness: 0.34,
    metalness: 0.2,
    clearcoat: sheen,
    clearcoatRoughness: 0.22,
  });
  m.userData.hl = 0.55;
  return m;
}

function plain(color, { roughness = 0.5, metalness = 0.1, map = null, hl = 0.35 } = {}) {
  const m = new THREE.MeshStandardMaterial({ color, roughness, metalness, map });
  m.userData.hl = hl;
  return m;
}

function decal(map, opts = {}) {
  return silicon(map, opts);
}

/* ------------------------------------------------------------------ */
/* Builders                                                            */
/* ------------------------------------------------------------------ */

function tag(mesh, partId, { cast = true, receive = true } = {}) {
  mesh.userData.partId = partId;
  mesh.castShadow = cast;
  mesh.receiveShadow = receive;
  return mesh;
}

function topPlane(w, d, material, y) {
  const g = new THREE.PlaneGeometry(w, d);
  g.rotateX(-Math.PI / 2);
  const mesh = new THREE.Mesh(g, material);
  mesh.position.y = y;
  return mesh;
}

function buildSubstrate(w, d, intW, intD) {
  const group = new THREE.Group();
  const bodyMat = plain("#323d52", { roughness: 0.62, metalness: 0.05, hl: 0.3 });
  const body = tag(new THREE.Mesh(new RoundedBoxGeometry(w, SUB_H, d, 2, 0.05), bodyMat), "substrate");
  body.position.y = SUB_H / 2;
  group.add(body);

  const topMat = plain("#ffffff", { roughness: 0.55, metalness: 0.08, map: substrateTexture(w, d, intW, intD), hl: 0.3 });
  group.add(tag(topPlane(w - 0.04, d - 0.04, topMat, SUB_H + 0.004), "substrate", { cast: false }));

  // Decoupling capacitors around the interposer.
  const capGeo = new THREE.BoxGeometry(0.1, 0.06, 0.2);
  const capMat = plain("#8d8470", { roughness: 0.45, metalness: 0.55, hl: 0.3 });
  const caps = [];
  const rx = intW / 2 + 0.45;
  const rz = intD / 2 + 0.45;
  for (let x = -intW / 2 + 0.2; x <= intW / 2 - 0.2; x += 0.36) {
    caps.push([x, -rz, 0]);
    caps.push([x, rz, 0]);
  }
  for (let z = -intD / 2 + 0.2; z <= intD / 2 - 0.2; z += 0.36) {
    caps.push([-rx, z, Math.PI / 2]);
    caps.push([rx, z, Math.PI / 2]);
  }
  const capMesh = new THREE.InstancedMesh(capGeo, capMat, caps.length);
  const m4 = new THREE.Matrix4();
  const q = new THREE.Quaternion();
  caps.forEach(([x, z, r], i) => {
    q.setFromAxisAngle(new THREE.Vector3(0, 1, 0), r);
    m4.compose(new THREE.Vector3(x, SUB_H + 0.03, z), q, new THREE.Vector3(1, 1, 1));
    capMesh.setMatrixAt(i, m4);
  });
  group.add(tag(capMesh, "substrate"));

  // Solder ball grid underneath.
  const ballGeo = new THREE.SphereGeometry(0.085, 10, 8);
  const ballMat = plain("#c3c8cf", { roughness: 0.3, metalness: 0.9, hl: 0.3 });
  const pitch = 0.4;
  const nx = Math.floor((w - 0.4) / pitch);
  const nz = Math.floor((d - 0.4) / pitch);
  const balls = new THREE.InstancedMesh(ballGeo, ballMat, nx * nz);
  let k = 0;
  for (let i = 0; i < nx; i += 1) {
    for (let j = 0; j < nz; j += 1) {
      m4.makeTranslation(-((nx - 1) * pitch) / 2 + i * pitch, -0.05, -((nz - 1) * pitch) / 2 + j * pitch);
      balls.setMatrixAt(k, m4);
      k += 1;
    }
  }
  group.add(tag(balls, "substrate", { receive: false }));
  return group;
}

function buildInterposer(w, d, texture) {
  const group = new THREE.Group();
  const mat = plain("#7c828b", { roughness: 0.55, metalness: 0.15, hl: 0.3 });
  const body = tag(new THREE.Mesh(new THREE.BoxGeometry(w, INT_H, d), mat), "interposer");
  body.position.y = INT_H / 2;
  group.add(body);
  const topMat = plain("#dfe2e7", { roughness: 0.55, metalness: 0.1, map: texture, hl: 0.3 });
  group.add(tag(topPlane(w, d, topMat, INT_H + 0.004), "interposer", { cast: false }));
  return group;
}

function buildHbm(x, z, w, d, sideTex, topTex) {
  const side = plain("#ffffff", { roughness: 0.5, metalness: 0.2, map: sideTex, hl: 0.45 });
  const top = silicon(topTex, { sheen: 0.4 });
  top.userData.hl = 0.45;
  const bottom = plain("#4a505a");
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, HBM_H, d), [side, side, top, bottom, side, side]);
  mesh.position.set(x, HBM_H / 2, z);
  return tag(mesh, "hbm");
}

function framedBlock(w, d, h, map, partId, x, z, y0) {
  const sideMat = plain("#2a2f37", { roughness: 0.4, metalness: 0.25, hl: 0.55 });
  const topMat = silicon(map, { sheen: 0.8 });
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), [sideMat, sideMat, topMat, sideMat, sideMat, sideMat]);
  mesh.position.set(x, y0 + h / 2, z);
  return tag(mesh, partId);
}

function buildLid(w, d, h0, plate) {
  const group = new THREE.Group();
  const mat = new THREE.MeshPhysicalMaterial({
    color: "#c9cdd3",
    roughness: 0.3,
    metalness: 0.85,
    clearcoat: 0.3,
    clearcoatRoughness: 0.35,
  });
  mat.userData.hl = 0.22;
  const top = tag(new THREE.Mesh(new RoundedBoxGeometry(w, plate, d, 3, 0.06), mat), "lid");
  top.position.y = h0 + plate / 2;
  group.add(top);
  const wall = 0.34;
  const wh = h0;
  const walls = [
    [w, wall, 0, -(d - wall) / 2],
    [w, wall, 0, (d - wall) / 2],
    [wall, d - 2 * wall, -(w - wall) / 2, 0],
    [wall, d - 2 * wall, (w - wall) / 2, 0],
  ];
  for (const [ww, dd, x, z] of walls) {
    const m = tag(new THREE.Mesh(new THREE.BoxGeometry(ww, wh, dd), mat), "lid");
    m.position.set(x, wh / 2, z);
    group.add(m);
  }
  return group;
}

function layer(name) {
  const g = new THREE.Group();
  g.userData.layer = name;
  return g;
}

function buildGpu() {
  const root = new THREE.Group();
  const subW = 10.4;
  const subD = 9.0;
  const intW = 7.0;
  const intD = 5.7;
  const dieW = 3.0;
  const dieD = 2.7;
  const gap = 0.16;
  const hbmW = 1.3;
  const hbmD = 1.05;
  const hbmZ = dieD / 2 + 0.18 + hbmD / 2;
  const hbmXs = [-2.31, -0.77, 0.77, 2.31];

  const sub = layer("substrate");
  sub.add(buildSubstrate(subW, subD, intW, intD));
  root.add(sub);

  // interposer with footprints in UV space (u along x, v along z)
  const uv = (x, z, w, d) => [(x - w / 2 + intW / 2) / intW, (z - d / 2 + intD / 2) / intD, (x + w / 2 + intW / 2) / intW, (z + d / 2 + intD / 2) / intD];
  const rects = [uv(-(dieW + gap) / 2, 0, dieW, dieD), uv((dieW + gap) / 2, 0, dieW, dieD)];
  for (const x of hbmXs) for (const z of [-hbmZ, hbmZ]) rects.push(uv(x, z, hbmW, hbmD));
  const bundles = [];
  for (const x of hbmXs) {
    const u = (x + intW / 2) / intW;
    bundles.push([u, 0.12, u, 0.36, 10]);
    bundles.push([u, 0.64, u, 0.88, 10]);
  }
  const inter = layer("interposer");
  inter.add(buildInterposer(intW, intD, interposerTexture(rects, { bundles })));
  // die to die bridge, embedded in the interposer between the two dies
  const bridgeMat = plain("#a98d5e", { roughness: 0.32, metalness: 0.8, hl: 0.4 });
  const bridge = tag(new THREE.Mesh(new RoundedBoxGeometry(0.62, 0.06, 2.1, 2, 0.02), bridgeMat), "link");
  bridge.position.set(0, INT_H + 0.03, 0);
  inter.add(bridge);
  const bridgeLines = stripeTexture({ count: 22, base: "#8e744b", stripe: "#d5bd8c", w: 64, h: 512 });
  bridgeLines.rotation = Math.PI / 2;
  bridgeLines.center.set(0.5, 0.5);
  const bl = plain("#ffffff", { roughness: 0.3, metalness: 0.7, map: bridgeLines, hl: 0.4 });
  const blMesh = tag(topPlane(0.5, 1.95, bl, INT_H + 0.064), "link", { cast: false });
  inter.add(blMesh);
  root.add(inter);

  const si = layer("silicon");
  const sideTex = hbmSideTexture();
  const topTex = hbmTopTexture();
  for (const x of hbmXs) for (const z of [-hbmZ, hbmZ]) si.add(buildHbm(x, z, hbmW, hbmD, sideTex, topTex));
  for (const s of [-1, 1]) {
    const x = (s * (dieW + gap)) / 2;
    const bodyMat = plain("#262a31", { roughness: 0.38, metalness: 0.25, hl: 0.55 });
    const body = tag(new THREE.Mesh(new THREE.BoxGeometry(dieW, DIE_H, dieD), bodyMat), "compute");
    body.position.set(x, DIE_H / 2, 0);
    si.add(body);
    const sm = tag(topPlane(dieW - 0.02, dieD - 0.02, decal(gpuDieTexture(s > 0)), DIE_H + 0.004), "sm", { cast: false });
    sm.position.x = x;
    si.add(sm);
  }
  root.add(si);

  const lid = layer("lid");
  lid.add(buildLid(8.0, 6.9, DIE_H + 0.06 + INT_H + 0.1, 0.16));
  lid.userData.optional = true;
  root.add(lid);

  root.userData.size = { w: subW, d: subD };
  return root;
}

function buildAsic() {
  const root = new THREE.Group();
  const subW = 10.4;
  const subD = 9.2;
  const intW = 7.4;
  const intD = 6.5;
  const die = 3.9;
  const hbmW = 1.1;
  const hbmD = 1.35;
  const hbmX = die / 2 + 0.22 + hbmW / 2;
  const hbmZs = [-2.205, -0.735, 0.735, 2.205];

  const sub = layer("substrate");
  sub.add(buildSubstrate(subW, subD, intW, intD));
  // ICI ports: high speed link blocks along the front and back package edges.
  const portTex = stripeTexture({ count: 12, base: "#2f3a4e", stripe: "#c2a874" });
  for (const z of [-(subD / 2 - 0.42), subD / 2 - 0.42]) {
    for (const x of [-3.3, -1.1, 1.1, 3.3]) {
      const m = plain("#ffffff", { roughness: 0.35, metalness: 0.6, map: portTex, hl: 0.5 });
      const port = tag(new THREE.Mesh(new RoundedBoxGeometry(1.7, 0.07, 0.42, 2, 0.02), m), "ici");
      port.position.set(x, SUB_H + 0.035, z);
      sub.add(port);
    }
  }
  root.add(sub);

  const uv = (x, z, w, d) => [(x - w / 2 + intW / 2) / intW, (z - d / 2 + intD / 2) / intD, (x + w / 2 + intW / 2) / intW, (z + d / 2 + intD / 2) / intD];
  const rects = [uv(0, 0, die, die)];
  for (const x of [-hbmX, hbmX]) for (const z of hbmZs) rects.push(uv(x, z, hbmW, hbmD));
  const bundles = [];
  // routing from the die's ICI edges out towards the package edge
  for (const u of [0.3, 0.42, 0.58, 0.7]) {
    bundles.push([u, 0.0, u, 0.2, 8]);
    bundles.push([u, 0.8, u, 1.0, 8]);
  }
  for (const z of hbmZs) {
    const v = (z + intD / 2) / intD;
    bundles.push([0.17, v, 0.24, v, 8]);
    bundles.push([0.76, v, 0.83, v, 8]);
  }
  const inter = layer("interposer");
  inter.add(buildInterposer(intW, intD, interposerTexture(rects, { bundles })));
  root.add(inter);

  const si = layer("silicon");
  const sideTex = hbmSideTexture();
  const topTex = hbmTopTexture();
  for (const x of [-hbmX, hbmX]) for (const z of hbmZs) si.add(buildHbm(x, z, hbmW, hbmD, sideTex, topTex));

  const bodyMat = plain("#262a31", { roughness: 0.38, metalness: 0.25, hl: 0.55 });
  const body = tag(new THREE.Mesh(new THREE.BoxGeometry(die, DIE_H, die), bodyMat), "die");
  body.position.y = DIE_H / 2;
  si.add(body);
  si.add(tag(topPlane(die - 0.02, die - 0.02, decal(asicDieTexture()), DIE_H + 0.004), "die", { cast: false }));

  const y0 = DIE_H + 0.004;
  const bh = 0.045;
  const mxuTex = gridTexture({ cells: 16 });
  const vecTex = laneTexture({ lanes: 8, horizontal: true });
  const scalarTex = gridTexture({ cells: 3, base: "#2a3039", frame: "#454d5a", size: 128 });
  const iciTex = stripeTexture({ count: 18, base: "#2b3139", stripe: "#a7906a" });
  const mxu = 1.18;
  for (const s of [-1, 1]) {
    // one TensorCore per half: two MXUs, a vector unit and a scalar unit
    const mx = s * (0.62 + mxu / 2 + 0.06);
    for (const z of [-(mxu / 2 + 0.07), mxu / 2 + 0.07]) {
      si.add(framedBlock(mxu, mxu, bh, mxuTex, "mxu", mx, z, y0));
    }
    const vx = s * 0.36;
    si.add(framedBlock(0.34, 1.86, bh, vecTex, "vector", vx, -0.31, y0));
    si.add(framedBlock(0.34, 0.34, bh, scalarTex, "scalar", vx, 0.98, y0));
  }
  for (const z of [-(die / 2 - 0.2), die / 2 - 0.2]) {
    for (const x of [-1.05, 1.05]) {
      si.add(framedBlock(1.6, 0.22, bh, iciTex, "ici", x, z, y0));
    }
  }
  root.add(si);

  root.userData.size = { w: subW, d: subD };
  return root;
}

/* ------------------------------------------------------------------ */
/* Scene                                                               */
/* ------------------------------------------------------------------ */

const ease = (t) => (t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2);

export function webglAvailable() {
  try {
    const c = document.createElement("canvas");
    return Boolean(c.getContext("webgl2") || c.getContext("webgl"));
  } catch {
    return false;
  }
}

export function createChipScene(container, options = {}) {
  const opts = {
    model: "gpu",
    explode: 0.6,
    showLid: false,
    reducedMotion: false,
    poster: false,
    background: null,
    margin: 1.0,
    onHover: () => {},
    onSelect: () => {},
    onLabel: () => {},
    onInteract: () => {},
    ...options,
  };

  const renderer = new THREE.WebGLRenderer({
    antialias: true,
    alpha: !opts.background,
    preserveDrawingBuffer: Boolean(opts.poster),
    powerPreference: "high-performance",
  });
  renderer.setPixelRatio(opts.poster ? 1 : Math.min(window.devicePixelRatio || 1, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.toneMappingExposure = 1.0;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  if (opts.background) renderer.setClearColor(opts.background, 1);
  else renderer.setClearColor(0x000000, 0);
  const canvas = renderer.domElement;
  canvas.style.display = "block";
  canvas.style.width = "100%";
  canvas.style.height = "100%";
  container.appendChild(canvas);

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  const room = new RoomEnvironment();
  const envRT = pmrem.fromScene(room, 0.04);
  room.dispose?.();
  scene.environment = envRT.texture;
  scene.environmentIntensity = 0.55;

  scene.add(new THREE.HemisphereLight("#ffffff", "#c8d3e6", 1.1));
  const key = new THREE.DirectionalLight("#ffffff", 2.1);
  key.position.set(5, 14, 7);
  key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048);
  key.shadow.camera.left = -9;
  key.shadow.camera.right = 9;
  key.shadow.camera.top = 9;
  key.shadow.camera.bottom = -9;
  key.shadow.camera.near = 1;
  key.shadow.camera.far = 40;
  key.shadow.bias = -0.0004;
  key.shadow.normalBias = 0.02;
  key.shadow.radius = 4;
  scene.add(key);
  const rim = new THREE.DirectionalLight("#dfe7f5", 1.2);
  rim.position.set(-9, 6, -8);
  scene.add(rim);
  const fill = new THREE.DirectionalLight("#ffffff", 0.5);
  fill.position.set(-6, 4, 9);
  scene.add(fill);

  const shadowMat = new THREE.MeshBasicMaterial({ map: contactShadowTexture(), transparent: true, depthWrite: false, opacity: 0.9 });
  const shadowPlane = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), shadowMat);
  shadowPlane.rotation.x = -Math.PI / 2;
  shadowPlane.position.y = -0.15;
  shadowPlane.scale.set(15, 13, 1);
  scene.add(shadowPlane);

  const models = { gpu: buildGpu(), asic: buildAsic() };
  for (const m of Object.values(models)) scene.add(m);

  const camera = new THREE.PerspectiveCamera(28, 1.6, 0.5, 200);
  // Default three quarter view: azimuth 32 degrees, elevation 30 degrees.
  const DEFAULT_DIR = new THREE.Vector3(Math.sin(0.5585) * Math.cos(0.5236), Math.sin(0.5236), Math.cos(0.5585) * Math.cos(0.5236));
  camera.position.copy(DEFAULT_DIR).multiplyScalar(22);

  let controls = null;
  if (!opts.poster) {
    controls = new OrbitControls(camera, canvas);
    controls.enableZoom = false;
    controls.enablePan = false;
    controls.enableDamping = true;
    controls.dampingFactor = 0.08;
    controls.rotateSpeed = 0.8;
    controls.minPolarAngle = 0.25;
    controls.maxPolarAngle = 1.38;
    controls.autoRotate = !opts.reducedMotion;
    controls.autoRotateSpeed = 0.6;
    // Let vertical swipes scroll the page on touch devices; horizontal drags rotate.
    canvas.style.touchAction = "pan-y";
    controls.addEventListener("start", () => {
      controls.autoRotate = false;
      opts.onInteract();
    });
  }

  const state = {
    model: opts.model,
    explode: opts.explode,
    explodeShown: opts.explode,
    showLid: opts.showLid,
    highlight: null,
    zoom: 1,
    zoomShown: 1,
    active: Boolean(opts.poster),
    raf: 0,
    dirty: true,
    width: 1,
    height: 1,
  };

  function applyVisibility() {
    for (const [id, m] of Object.entries(models)) m.visible = id === state.model;
    const lid = models.gpu.children.find((c) => c.userData.layer === "lid");
    if (lid) lid.visible = state.showLid;
    state.dirty = true;
  }

  function applyExplode(e) {
    const t = ease(Math.max(0, Math.min(1, e)));
    for (const m of Object.values(models)) {
      for (const g of m.children) {
        const gapY = LAYER_GAP[g.userData.layer] ?? 0;
        let base = 0;
        if (g.userData.layer === "interposer") base = SUB_H + 0.03;
        if (g.userData.layer === "silicon") base = SUB_H + 0.03 + INT_H + 0.03;
        g.position.y = base + gapY * t;
      }
    }
  }

  function stackTop() {
    const t = ease(state.explodeShown);
    let top = SUB_H + 0.06 + INT_H + HBM_H + LAYER_GAP.silicon * t;
    if (state.model === "gpu" && state.showLid) top = Math.max(top, SUB_H + 0.06 + 0.62 + LAYER_GAP.lid * t);
    return top;
  }

  // Fit the package to the view. The package is wrapped in a cylinder (footprint
  // diagonal by stack height) so the framing does not breathe while it turns. A
  // binary search finds the distance at which the cylinder fills the frame, then
  // the target is nudged so the projection is vertically centred.
  const fitCam = new THREE.PerspectiveCamera();
  const fitPts = [];
  for (let i = 0; i < 24; i += 1) fitPts.push(new THREE.Vector3());
  const fitP = new THREE.Vector3();
  const fit = { key: "", distance: 20, y: 1 };

  function fitView() {
    const { w, d } = models[state.model].userData.size;
    const r = Math.hypot(w, d) / 2;
    const top = stackTop();
    const dir = tmpV2.copy(camera.position).sub(target).normalize();
    const key = [state.model, top.toFixed(3), dir.y.toFixed(3), camera.aspect.toFixed(3), opts.margin].join("|");
    if (key === fit.key) return fit;
    fit.key = key;
    for (let i = 0; i < 12; i += 1) {
      const a = (i / 12) * Math.PI * 2;
      fitPts[i].set(Math.cos(a) * r, -0.1, Math.sin(a) * r);
      fitPts[i + 12].set(Math.cos(a) * r * 0.82, top, Math.sin(a) * r * 0.82);
    }
    fitCam.fov = camera.fov;
    fitCam.aspect = camera.aspect;
    fitCam.near = 0.1;
    fitCam.far = 500;
    fitCam.updateProjectionMatrix();
    const lim = 1 / opts.margin;
    let ty = top * 0.4;
    let dist = 20;
    for (let pass = 0; pass < 3; pass += 1) {
      const tgt = new THREE.Vector3(0, ty, 0);
      let lo = 2;
      let hi = 200;
      for (let it = 0; it < 22; it += 1) {
        const mid = (lo + hi) / 2;
        fitCam.position.copy(tgt).addScaledVector(dir, mid);
        fitCam.lookAt(tgt);
        fitCam.updateMatrixWorld();
        let ok = true;
        for (const p of fitPts) {
          fitP.copy(p).project(fitCam);
          if (fitP.z > 1 || fitP.z < -1 || Math.abs(fitP.x) > lim || Math.abs(fitP.y) > lim) {
            ok = false;
            break;
          }
        }
        if (ok) hi = mid;
        else lo = mid;
      }
      dist = hi;
      fitCam.position.copy(tgt).addScaledVector(dir, dist);
      fitCam.lookAt(tgt);
      fitCam.updateMatrixWorld();
      let ymin = Infinity;
      let ymax = -Infinity;
      for (const p of fitPts) {
        fitP.copy(p).project(fitCam);
        ymin = Math.min(ymin, fitP.y);
        ymax = Math.max(ymax, fitP.y);
      }
      const mid = (ymin + ymax) / 2;
      const worldPerNdc = Math.tan(THREE.MathUtils.degToRad(camera.fov) / 2) * dist;
      ty += (mid * worldPerNdc) / Math.max(0.2, Math.cos(Math.asin(dir.y)));
    }
    fit.distance = dist;
    fit.y = ty;
    return fit;
  }

  function fitDistance() {
    return fitView().distance;
  }

  function targetY() {
    return fitView().y;
  }

  const tmpBox = new THREE.Box3();
  const tmpV = new THREE.Vector3();
  const tmpV2 = new THREE.Vector3();

  function highlightMeshes(id) {
    const out = [];
    if (!id) return out;
    const ids = id === "compute" ? ["compute", "sm"] : [id];
    models[state.model].traverse((o) => {
      if (o.isMesh && ids.includes(o.userData.partId)) out.push(o);
    });
    return out;
  }

  function applyHighlight() {
    const on = new Set(highlightMeshes(state.highlight));
    for (const m of Object.values(models)) {
      m.traverse((o) => {
        if (!o.isMesh || !o.userData.partId) return;
        const mats = Array.isArray(o.material) ? o.material : [o.material];
        for (const mat of mats) {
          if (!mat.emissive) continue;
          if (on.has(o)) {
            mat.emissive.copy(HIGHLIGHT);
            mat.emissiveIntensity = mat.userData.hl ?? 0.4;
          } else {
            mat.emissive.setRGB(0, 0, 0);
            mat.emissiveIntensity = 1;
          }
        }
      });
    }
    state.dirty = true;
  }

  function labelPosition() {
    const meshes = highlightMeshes(state.highlight);
    if (!meshes.length || !meshes[0].visible) return null;
    tmpBox.makeEmpty();
    for (const m of meshes) tmpBox.expandByObject(m);
    tmpBox.getCenter(tmpV);
    tmpV.y = tmpBox.max.y;
    tmpV.project(camera);
    if (tmpV.z > 1) return null;
    return { x: ((tmpV.x + 1) / 2) * state.width, y: ((1 - tmpV.y) / 2) * state.height };
  }

  function resize() {
    const w = Math.max(1, container.clientWidth);
    const h = Math.max(1, container.clientHeight);
    state.width = w;
    state.height = h;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    state.dirty = true;
  }

  const target = new THREE.Vector3();
  const viewDir = new THREE.Vector3();
  function step() {
    let moving = false;
    const de = state.explode - state.explodeShown;
    if (Math.abs(de) > 0.0005) {
      state.explodeShown += opts.reducedMotion ? de : de * 0.14;
      applyExplode(state.explodeShown);
      moving = true;
    } else if (de !== 0) {
      state.explodeShown = state.explode;
      applyExplode(state.explodeShown);
      moving = true;
    }
    const dz = state.zoom - state.zoomShown;
    if (Math.abs(dz) > 0.001) {
      state.zoomShown += opts.reducedMotion ? dz : dz * 0.16;
      moving = true;
    } else state.zoomShown = state.zoom;

    // Keep the viewing direction from the previous frame, then re-place the camera
    // around the new target so the elevation never drifts as the target moves.
    const dir = viewDir.copy(camera.position).sub(target).normalize();
    const ty = targetY();
    const dist = fitDistance() * state.zoomShown;
    target.set(0, ty, 0);
    if (controls) controls.target.copy(target);
    camera.position.copy(target).addScaledVector(dir, dist);
    if (controls) {
      if (controls.update()) moving = true;
      if (controls.autoRotate) moving = true;
    } else camera.lookAt(target);
    return moving;
  }

  function render() {
    renderer.render(scene, camera);
    const p = state.highlight ? labelPosition() : null;
    opts.onLabel(p);
    state.dirty = false;
  }

  function loop() {
    state.raf = 0;
    if (!state.active) return;
    const moving = step();
    if (moving || state.dirty) render();
    state.raf = requestAnimationFrame(loop);
  }

  function kick() {
    state.dirty = true;
    if (state.active && !state.raf) state.raf = requestAnimationFrame(loop);
  }

  // Picking
  const raycaster = new THREE.Raycaster();
  const ndc = new THREE.Vector2();
  function isShown(o) {
    for (let p = o; p; p = p.parent) if (!p.visible) return false;
    return true;
  }
  function pick(clientX, clientY) {
    const r = canvas.getBoundingClientRect();
    ndc.set(((clientX - r.left) / r.width) * 2 - 1, -((clientY - r.top) / r.height) * 2 + 1);
    raycaster.setFromCamera(ndc, camera);
    const hits = raycaster.intersectObject(models[state.model], true);
    for (const h of hits) if (h.object.userData.partId && isShown(h.object)) return h.object.userData.partId;
    return null;
  }
  let lastHover = null;
  let down = null;
  const onMove = (ev) => {
    if (ev.pointerType === "touch" || down) return;
    const id = pick(ev.clientX, ev.clientY);
    canvas.style.cursor = id ? "pointer" : "grab";
    if (id !== lastHover) {
      lastHover = id;
      opts.onHover(id);
    }
  };
  const onLeave = () => {
    if (lastHover !== null) {
      lastHover = null;
      opts.onHover(null);
    }
  };
  const onDown = (ev) => {
    down = { x: ev.clientX, y: ev.clientY };
  };
  const onUp = (ev) => {
    if (down && Math.hypot(ev.clientX - down.x, ev.clientY - down.y) < 6) {
      opts.onSelect(pick(ev.clientX, ev.clientY));
      opts.onInteract();
      if (controls) controls.autoRotate = false;
    }
    down = null;
  };
  if (!opts.poster) {
    canvas.addEventListener("pointermove", onMove);
    canvas.addEventListener("pointerleave", onLeave);
    canvas.addEventListener("pointerdown", onDown);
    canvas.addEventListener("pointerup", onUp);
    canvas.addEventListener("pointercancel", () => {
      down = null;
    });
  }

  let ro = null;
  if (typeof ResizeObserver !== "undefined" && !opts.poster) {
    ro = new ResizeObserver(() => {
      resize();
      kick();
    });
    ro.observe(container);
  }

  applyVisibility();
  applyExplode(state.explodeShown);
  resize();

  const api = {
    canvas,
    setModel(id) {
      if (!models[id] || id === state.model) return;
      state.model = id;
      applyVisibility();
      applyHighlight();
      kick();
    },
    setExplode(v, immediate = false) {
      state.explode = Math.max(0, Math.min(1, v));
      if (immediate) {
        state.explodeShown = state.explode;
        applyExplode(state.explodeShown);
      }
      kick();
    },
    setShowLid(v) {
      state.showLid = Boolean(v);
      applyVisibility();
      kick();
    },
    setHighlight(id) {
      if (state.highlight === id) return;
      state.highlight = id;
      applyHighlight();
      kick();
    },
    zoom(dir) {
      state.zoom = Math.max(0.55, Math.min(1.4, state.zoom * (dir > 0 ? 0.85 : 1 / 0.85)));
      if (controls) controls.autoRotate = false;
      kick();
    },
    resetView() {
      state.zoom = 1;
      const dist = fitDistance();
      camera.position.copy(target).addScaledVector(DEFAULT_DIR, dist);
      kick();
    },
    setView(azimuthDeg, elevationDeg) {
      const az = THREE.MathUtils.degToRad(azimuthDeg);
      const el = THREE.MathUtils.degToRad(elevationDeg);
      DEFAULT_DIR.set(Math.sin(az) * Math.cos(el), Math.sin(el), Math.cos(az) * Math.cos(el));
      camera.position.copy(target).addScaledVector(DEFAULT_DIR, 30);
      const dist = fitDistance();
      camera.position.copy(target).addScaledVector(DEFAULT_DIR, dist);
      state.dirty = true;
    },
    setSize(w, h) {
      container.style.width = `${w}px`;
      container.style.height = `${h}px`;
      resize();
    },
    setActive(v) {
      state.active = Boolean(v);
      if (state.active) kick();
      else if (state.raf) {
        cancelAnimationFrame(state.raf);
        state.raf = 0;
      }
    },
    // Synchronous render, used for posters and the first frame.
    renderNow() {
      step();
      render();
    },
    dispose() {
      api.setActive(false);
      ro?.disconnect();
      controls?.dispose();
      canvas.removeEventListener("pointermove", onMove);
      canvas.removeEventListener("pointerleave", onLeave);
      canvas.removeEventListener("pointerdown", onDown);
      canvas.removeEventListener("pointerup", onUp);
      const textures = new Set();
      scene.traverse((o) => {
        if (o.geometry) o.geometry.dispose();
        const mats = o.material ? (Array.isArray(o.material) ? o.material : [o.material]) : [];
        for (const m of mats) {
          for (const k of ["map", "roughnessMap", "normalMap"]) if (m[k]) textures.add(m[k]);
          m.dispose();
        }
      });
      for (const t of textures) t.dispose();
      envRT.dispose();
      pmrem.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
      canvas.remove();
    },
  };
  return api;
}

export const COLORS = { NAVY };
