# CLAUDE.md — Portfolio di Filippo Vicentini

Questo file viene letto da Claude all'inizio di ogni sessione. **Aggiornare la sezione "Stato del progetto" alla fine di ogni sessione di lavoro.**

Filippo scrive in italiano: rispondere in italiano. I contenuti del sito sono in inglese.

## Il progetto

Sito personale / portfolio di Filippo Vicentini (AI/ML Developer & Data Scientist).

- **Dominio:** https://filippovicentini.dev
- **Repo:** `git@github.com:filippovicentini/portfolio.git`
- **Hosting:** Cloudflare Pages, progetto `filippo-vicentini`, collegato a GitHub.
  - Push su `main` → deploy in produzione.
  - Push su qualsiasi altro ramo → URL di anteprima (`<hash>.filippo-vicentini.pages.dev`), visibile nei check del commit su GitHub (`gh api repos/filippovicentini/portfolio/commits/<sha>/check-runs`).
  - Build settings (configurati il 2026-12-07): build command `npm run build`, output `dist`. Node da `.node-version` (24).

## Stack

Astro 7 (sito statico) · MDX · GSAP (ScrollTrigger, SplitText) · Lenis · Three.js · Geist / Geist Mono (fontsource). Nessun backend.

```bash
npm run dev       # http://localhost:4321
npm run build     # output in dist/
npm run preview   # in Astro 7 parte come demone: `npx astro preview stop` per fermarlo
```

## Dove sta cosa

- `src/content/projects/*.mdx` — un file per case study. Il nome del file è lo slug (`/projects/<slug>`). Lo schema è in `src/content.config.ts` (`order`, `featured`, `hue`, `cover`, `github`, `privateCode`, `side`…).
- `src/data/site.ts` — profilo, esperienze, skills, formazione, certificazioni, link, stats. Unica fonte per questi contenuti.
- `src/components/home/` — sezioni della homepage: Hero, Marquee, About, Work, Experience, Skills, Education.
- `src/components/case/` — Figure, Metrics, Steps/Step, Callout, usati negli MDX.
- `src/components/` — Nav, Footer (sezione contatti), CommandPalette (⌘K), Cursor, Icon.
- `src/layouts/Base.astro` — head, SEO/Open Graph/JSON-LD e script globali.
- `src/scripts/motion.ts` — motore animazioni basato su attributi `data-*` (vedi README).
- `src/scripts/neural.ts` — rete neurale WebGL della hero (caricata in lazy dopo il primo paint).
- `src/styles/global.css` — design token (colori, tipografia fluida, spaziature) e stili base.
- `public/` — CV (`cv-filippo-vicentini.pdf`), favicon, `og.jpg` (anteprima social 1200×630), robots.txt, `_headers`.

## Convenzioni e decisioni

- **Direzione visiva "Neural WebGL"**, scelta da Filippo: dark profondo, accento blu-viola `#8b9cff` → ciano `#5ee0ff`, ogni progetto ha un suo `hue`. Animazioni ricche, ma sempre:
  - rispettare `prefers-reduced-motion`, cioè nessuna animazione e tutto visibile;
  - non nascondere contenuti se il JS non parte (`.js` / `.motion-failed` in `Base.astro`).
- **Un solo markup per mobile e desktop.** Mai duplicare sezioni con classi `mobile-only`: era il problema principale del vecchio sito.
- **Nessun contenuto inventato.** Metriche, date e affermazioni devono venire dai contenuti esistenti o da Filippo. Le frasi nuove vanno segnalate.
- **URL dei progetti:** `build.format: 'file'`, così i vecchi link `/projects/<slug>.html` continuano a funzionare.
- **Immagini** in `src/assets/` (non in `public/`), così Astro le converte in WebP responsive.
- I disegni tecnici YOLO sono **anonimizzati**: non pubblicare dati aziendali di Manni Sipre.
- GSAP: con i filtri usare sempre `fromTo` con un valore iniziale esplicito (`brightness(1)`). Interpolare da `none` parte da 0.
- **Commit e push solo quando Filippo lo chiede.** Lavorare su rami, non su `main`.

## Verifica visiva

Chrome è installato. Per gli screenshot si usa `puppeteer-core` (installato nella scratchpad, non nel progetto) con `executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'`:

- `--disable-webgl` per screenshot veloci;
- `--use-angle=swiftshader --enable-unsafe-swiftshader` per vedere la rete neurale (lento);
- scroll con `window.__lenis.scrollTo(y, { immediate: true })`.

## Stato del progetto

_Ultimo aggiornamento: 2026-12-07_

### Fatto

- **2026-12-07 — Redesign completo** sul ramo `redesign-neural`.
  - Il vecchio sito statico (HTML/CSS/JS, ~7.200 righe di CSS a strati) è stato sostituito da Astro.
  - Contenuti invariati, tranne alcune frasi nuove ancora da approvare (vedi sotto).
  - Verificati desktop, mobile, case study, ⌘K, menu mobile, reduced motion, 404 e vecchi URL `.html`.
- Build settings di Cloudflare Pages aggiornati da Filippo.

- 2026-12-07 — Commit `c7d7961` pushato su `redesign-neural`; build Cloudflare riuscita.
  - Il push SSH da Claude fallisce: la chiave è protetta da passphrase e non è caricata nell'agent. Usare `git -c credential.helper= -c credential.helper='!gh auth git-credential' push https://github.com/filippovicentini/portfolio.git <ramo>`.

### Da fare / da decidere

- [x] Anteprime sbloccate (2026-12-07):
  - Il Bulk Redirect `pages_to_custom_domain` (account-level) aveva "Include subdomains" attivo e mandava anche le anteprime su `filippovicentini.dev`. Filippo ha tolto quella spunta; il redirect resta solo per `filippo-vicentini.pages.dev`.
  - Le anteprime sono protette da **Cloudflare Access** (302 verso `filippo-vicentini-pages.cloudflareaccess.com`): solo Filippo può vederle dopo il login, Claude no. Per verifiche visive Claude usa il preview locale.
- [x] Filippo ha visto l'anteprima: "mi piace". Pubblicato subito: `redesign-neural` unito a `main` (fast-forward) il 2026-12-07.
- Nota: il sito attuale in produzione risponde 200 con la homepage agli URL inesistenti. Il nuovo sito ha `404.astro`.
- [ ] Filippo ha detto che "c'è qualcosa da migliorare": raccogliere i suoi feedback.
- [ ] Far approvare a Filippo le frasi nuove che non erano nel vecchio sito:
  - nota sotto il manifesto ("I care about the whole path…") in `About.astro`;
  - "Two years building machine learning…" in `Experience.astro`;
  - testo contatti ("Open to conversations…") in `Footer.astro`;
  - testi della pagina 404.
- [ ] Idee possibili, solo se Filippo le vuole:
  - versione italiana del sito;
  - immagini di copertina per Amazon e Robotics;
  - Cloudflare Web Analytics.
