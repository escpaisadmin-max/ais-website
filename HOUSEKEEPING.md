# AIS Website — Housekeeping Guide

This document is for future Claude Code sessions (or any developer) working on this repo. It covers the content workflow, file conventions, and how to add new material.

> **Campus Life rule.** Any change to how the site describes AIS (society description, divisions, recruitment and selectivity, newsletter signup, main section URLs, branding) must also be made on the ESCP Campus Life page in the same piece of work. How and where: [`docs/campus-life.md`](docs/campus-life.md).

---

## Project Overview

- **Stack:** React 19 + Vite + Tailwind CSS v4 + Framer Motion + react-pdf
- **Hosting:** Vercel (SPA with `vercel.json` rewrites for client-side routing)
- **Content approach:** EDUs, Newsletters, Founder Reports, and Events are managed in **Google Drive** and auto-published (see next section). Team, partner logos, stats, divisions, and site config are still hand-edited in `src/data/`.
- **Brand font:** Georgia (serif). Brand colors defined as Tailwind `@theme` variables in `src/styles/index.css`.

---

## Content via Google Drive (auto-sync)

EDUs, Newsletters, Founder Reports, and Events publish **automatically from Google Drive** — board members just drag files in; no code, no PDFs committed by hand.

**How it flows:** Drive → scheduled GitHub Action (`.github/workflows/drive-sync.yml`, every ~15 min, keyless auth via Workload Identity Federation) runs `ops/drive-sync/` → regenerates the data files + copies PDFs/photos into `public/` → commits → Vercel deploys.

> ⚠️ `src/data/presentations.js`, `newsletters.js`, `founderReports.js`, and `events.js` are now **AUTO-GENERATED** (each carries a "do not edit by hand" banner). Editing them directly does nothing useful — the next sync overwrites them. **Change content in Drive instead.**

**Drive folder** — "AIS Website Content", shared as Viewer with `drive-sync@ais-escp-website.iam.gserviceaccount.com`:
```
EDUs/  → PE, VC, HF, RE          Newsletters/  → PE, VC, HF, RE
Founder Reports/                  Events/  → one sub-folder per event
```

**Naming (PDF libraries):** `YYYY-MM Title.pdf` (e.g. `2025-02 Guide to LBO Modeling.pdf`); `YYYY-Qn`/`YYYY` also work for reports. Department = the sub-folder. Page count is read automatically. Google Slides/Docs can be dropped directly (auto-converted to PDF). An optional same-named `.txt` becomes the description.

**Events:** one sub-folder per event (folder name = URL slug) containing an `event.json` (title, date such as "October 2026" or "2026-10-22", partnerName, partnerUrl, division, type, description, fullDescription, keyTakeaways, bannerLogo, optional photoPosition such as "50% 80%" to show a lower part of the banner photo; the events page lists newest first) plus images — a `banner.*` image becomes the hero, the rest form the gallery. Rendering: a real `photo` is used as the hero if present; otherwise a navy→ocean gradient shows `bannerLogo` (or just the title). `partnerUrl` turns the "In partnership with …" line into a link.

**Operating it** (full detail in `ops/drive-sync/README.md`):
- Manual run: `gh workflow run drive-sync.yml -f dry_run=true` then `gh run watch <id>` (drop `dry_run` for a real run).
- Safety guard: the sync refuses to wipe a populated category to empty.
- Migrating existing content in: upload PDFs named with the **current site titles** so descriptions / issue numbers / URLs carry over automatically.

---

## Web editions (publication rebuilt as a full web page)

A PDF publication can get a web edition: the same analysis as a readable, crawlable article with native charts, FAQ, glossary and interactive parts. First one: HF Newsletter (28), `/newsletters/hf-can-nvidia-keep-its-customers` (December 2026).

- Data: one file per edition in `src/data/webEditions/<publication id>.js`, registered in `src/data/webEditions/index.js`. The id must equal the id the Drive sync gives the PDF (`<department>-<slugified title>`, max 60 characters), so name the Drive file to match (for #28: `2026-12 Can Nvidia Keep Its Customers.pdf` in Hedge Funds/Newsletters).
- Until the PDF is in Drive, the edition's `publication` fallback stands in (no PDF buttons); once the sync adds the entry, Drive wins automatically (`src/lib/publications.js`).
- Rendering: `src/components/web-edition/` (shell, block types `p`, `h3`, `callout`, `list`, `stats`, `timeline`, `table`, `chart`, `model`, `chips`, `systolic`). Charts are inline SVG with real text and a data table; the 3D chip viewer loads three.js lazily behind a poster image.
- SEO: `pageMetadata.js` uses the edition's `seo` block (title, description, per page OG image), adds `article:*` meta, a NewsArticle + FAQPage + DefinedTermSet + BreadcrumbList graph, and a markdown alternate at `<page>.md` (noindex, canonical to the page) for AI assistants.
- Rules: figures verbatim from the PDF or a listed source, no dashes in prose, corrections against the PDF listed in `corrections` and mirrored in the PDF.
- Assets: `public/newsletters/web/<edition>/` (webp posters, `og.jpg` 1200x630).

---

## Adding New Team Members

1. Save the headshot to `public/team/` with a URL-safe filename: `firstname-lastname.jpg` (no spaces). Use `scripts/process-headshots.py` so the eyes line up with everyone else's, then `scripts/uniform-background.py <slug>` so the photo gets the shared grey background (every team photo has it since November 2026). Bump `PHOTO_VERSION` in `src/components/about/TeamMemberCard.jsx` when you replace an existing photo, so browsers fetch the new one.
2. Add the entry to `src/data/team.js` under the correct section:
   - `leadership` array for President, VP, Treasurer, Head of Events, etc.
   - `divisions.{pe|vc|hf|re}.members` array for division presidents and analysts
   - `adminStaff` array for operations roles
3. LinkedIn URLs and bios can be left empty (`""`) and filled in later.

**Important:** Never use filenames with spaces for photos — they break in some browsers due to URL encoding.

---

## Adding New Partner/Employer Logos

1. Save the logo (PNG or SVG, transparent background preferred) to `public/logos/`.
2. Add an entry to `src/data/partners.js`.
3. If this company had an event, set `eventSlug` to the event's slug so the logo links to the event detail page.

---

## ESCP Campus Life

escpais.com has a mirror profile on ESCP Campus Life (campuslife.escp.eu/ldnrealestate). When you change how the site describes AIS (description, divisions, recruitment and selectivity, newsletter signup, section URLs, branding), update Campus Life in the same piece of work and add a line to the change log in `docs/campus-life.md`. Single publications, events and team changes don't need mirroring.

---

## Key Files Reference

| File | Purpose |
|---|---|
| `src/data/team.js` | Team members, photos, roles, LinkedIn |
| `src/data/presentations.js` | EDU library entries — **auto-generated from Drive** |
| `src/data/newsletters.js` | Newsletter library entries — **auto-generated from Drive** |
| `src/data/events.js` | Event cards/detail pages — **auto-generated from Drive** |
| `src/data/founderReports.js` | Founder Report entries — **auto-generated from Drive** |
| `ops/drive-sync/` | Drive→site sync script + its README |
| `.github/workflows/drive-sync.yml` | Scheduled sync workflow (keyless WIF) |
| `src/data/partners.js` | Scrolling logo banner on homepage |
| `src/data/stats.js` | Animated stat counters on homepage |
| `src/data/divisions.js` | Division names and descriptions |
| `src/data/siteConfig.js` | Nav links, social URLs, newsletter config |
| `src/styles/index.css` | Brand colors, base styles, animations |
| `docs/campus-life.md` | ESCP Campus Life mirror pages: what to keep in sync and how to edit |

---

## Build & Deploy

```bash
npm run dev      # Local dev server
npm run build    # Production build → dist/
npm run preview  # Preview production build locally
```

Vercel auto-deploys from the connected Git branch. The `vercel.json` file handles SPA routing by rewriting all paths to `index.html`.

---

## Working Directory Note

The project directory has a trailing space in its name (`AIS website `). The `Read` and `Edit` tools may fail with absolute paths. Use `Bash` with relative paths from within the `ais-website/` directory, or `cd` into it first.

---

## Git Conventions

- Commit messages should be concise and describe the change.
- Do not commit `node_modules/`, `dist/`, or `.DS_Store` (covered by `.gitignore`).
- Do not commit working files (PPTX, DOCX, XLSX, outlines, drafts). Only final PDFs.
- Remote: `origin` → `https://github.com/escpaisadmin-max/ais-website`

## Search Console data

Google Search Console data for escpais.com lands every Monday in the private sheet "AIS Search Console data" (Drive: AIS Website Content). How it works and who has access: `ops/search-console/README.md`.
