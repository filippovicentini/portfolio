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

## Skill del progetto

Installate il 2026-12-07 in `.claude/skills/`, versioni fissate in `skills-lock.json`. Aggiornarle con `npx skills update -p`. Sono state scelte solo fonti affidabili e i file sono stati controllati prima dell'installazione.

| Skill | Fonte | Quando usarla |
| --- | --- | --- |
| `frontend-design` | anthropics/skills | nuove sezioni, restyling, scelte visive |
| `gsap-core`, `gsap-scrolltrigger`, `gsap-plugins`, `gsap-performance` | greensock (ufficiali) | qualsiasi modifica alle animazioni (`motion.ts`, script nei componenti) |
| `web-quality-audit` | addyosmani/web-quality-skills | audit complessivo prima di un rilascio |
| `performance`, `accessibility`, `seo` | addyosmani/web-quality-skills | ottimizzazioni mirate, audit specifici |

Scartata `astrolicious/agent-skills@astro`: repo con troppo poche stelle per fidarsi. Per Astro va bene la documentazione ufficiale.

Filippo ha deciso il 2026-12-07 di **non** aggiungere `core-web-vitals`, `best-practices` e la skill di progetto `verifica-visiva` (presenti nel progetto punto-autoricambi). Non riproporle.

## Verifica visiva (regola)

**Dopo ogni modifica visibile, verificare il sito nel browser vero con il plugin `chrome-devtools-mcp`** (marketplace `claude-plugins-official`, attivato in `.claude/settings.json`). È lo stesso plugin del progetto punto-autoricambi. Regola richiesta da Filippo il 2026-12-07. Una modifica di interfaccia non è finita finché non è passata da questo controllo.

- Skill del plugin da caricare:
  - `chrome-devtools` sempre;
  - `a11y-debugging` per l'accessibilità;
  - `debug-optimize-lcp` per la velocità di caricamento.
- Dove controllare:
  - `npm run build` + `npx astro preview` (http://localhost:4321) per le modifiche locali;
  - l'URL di anteprima o di produzione dopo un deploy.
- Cosa controllare:
  - screenshot a larghezze 390 (smartphone), 820 (tablet) e 1440 (desktop), scorrendo tutta la homepage e almeno una pagina progetto;
  - errori in console;
  - focus da tastiera;
  - contrasto;
  - spostamenti del layout;
  - `prefers-reduced-motion`;
  - le interazioni toccate dalla modifica (⌘K, menu, link).
- Le anteprime `*.filippo-vicentini.pages.dev` sono dietro Cloudflare Access: da browser automatico non si aprono. Usare il preview locale.
- Il plugin si attiva solo all'avvio di una sessione. Se i suoi strumenti non ci sono, dirlo a Filippo e nel frattempo usare il ripiego qui sotto, senza fingere di aver usato il plugin.
- `enabledPlugins` in `.claude/settings.json` **non basta**: il plugin va anche installato per questa cartella (`claude plugin install chrome-devtools-mcp@claude-plugins-official --scope project`, fatto il 2026-12-07). Se gli strumenti mancano dopo un riavvio, controllare che `~/.claude/plugins/installed_plugins.json` abbia una voce con il `projectPath` di questo progetto.

**Safari/iPhone:** Chrome non riproduce i comportamenti di Safari. Per controllarli usare Playwright con WebKit nella scratchpad (`npm i playwright-core`, `npx playwright-core install webkit`, profilo `devices['iPhone 15']`). I gesti del browser (doppio tocco, zoom) però si vedono solo sul telefono vero.

**Ripiego, senza plugin:** `puppeteer-core` (installato nella scratchpad, non nel progetto) con `executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'`:

- `--disable-webgl` per screenshot veloci;
- `--use-angle=swiftshader --enable-unsafe-swiftshader` per vedere la rete neurale (lento);
- scroll con `window.__lenis.scrollTo(y, { immediate: true })`.

## Stato del progetto

_Ultimo aggiornamento: 2026-12-17_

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
- **Audit del 2026-12-07** (Lighthouse e trace con chrome-devtools-mcp sul preview locale). Punteggi iniziali della home: A11y 92, Best Practices 100, SEO 100, Agentic 50.
- **Correzioni sul ramo `audit-fixes`** (2026-12-07, commit `d9784ff` pushato, build Cloudflare riuscita, anteprima `audit-fixes.filippo-vicentini.pages.dev`; unito a `main` su richiesta di Filippo il 2026-12-07):
  - canonical e `og:url` della home puntavano a `/index`, che fa un redirect 308. Bug presente anche in produzione. Corretto in `Base.astro`;
  - `aria-label` sul manifesto: ora testo `sr-only` più copia animata `aria-hidden`, con SplitText `aria: 'none'`;
  - logo "fv." e pulsante ⌘K: testo `sr-only` al posto di `aria-label`;
  - preload dei due font Geist;
  - ingresso della hero in CSS, con il titolo diviso in lettere da Astro: non aspetta più JS e font. Filippo ha scelto un ingresso più rapido per "Applied AI for real…" (0,2 s di attesa, 0,6 s di durata), perché è l'elemento LCP e Chrome lo misura solo alla fine dell'animazione.
  - Risultati: home A11y 96, Agentic 100. LCP desktop a freddo con mediana 1,8 s (prima 2,4 s). Mobile con throttling 7,5 s (prima 7,9 s).
- [ ] Ancora aperti dopo l'audit:
  - LCP mobile con throttling: il limite ora è il thread principale (primo layout circa 2,7 s, avvio di motion.js e Hero circa 2,3 s con CPU 4×);
  - contrasto 1,35:1 delle parole del manifesto non ancora "accese" (opacità 0,14): decisione estetica di Filippo;
  - header HSTS e frame-ancestors, avviso deprecazione `THREE.Clock`, input della palette senza `name`. (La copertina di Processing Times troppo grande su mobile non c'è più: copertine tolte dalle pagine progetto il 2026-12-09.)
- [ ] Filippo ha detto che "c'è qualcosa da migliorare": raccogliere i suoi feedback.
- **2026-12-07 — Homepage più minimal** sul ramo `minimal-desktop` (commit `a85d000`, unito a `main` e online il 2026-12-07), su richiesta di Filippo ("su PC troppe scritte inutili"). Tagli scelti da lui, validi per tutti i dispositivi:
  - via i sottotitoli accanto ai titoli di Work, Experience, Skills ed Education, e la nota "I care about the whole path…" in About;
  - Experience: i riquadri delle aree di lavoro sono diventati chip con i soli titoli; via il riquadro "Selected work project";
  - Skills: le card mostrano solo titolo e strumenti (via numero, chiave, verbi, descrizione e link "Proof"); via la barra "Core foundation";
  - Footer: via la riga delle competenze, l'orologio e la scritta gigante "Vicentini".
  - Filippo **non** ha voluto togliere: gli extra della hero (riga in basso, orologio nella barra), il marquee e le descrizioni delle lauree in Education. Non riproporli. (La lista focus della hero l'ha poi tolta il 2026-12-09.)
  - In `site.ts` restano i campi non più mostrati (`foundation`, `key`/`verbs`/`body`/`proof` delle skills, `body` e `project` delle esperienze), così si possono ripristinare.
  - Homepage desktop: da circa 11.900 a 10.600 px, da circa 1.130 a 820 parole.
- **2026-12-07 — Homepage compatta su smartphone** sul ramo `mobile-compact` (unito a `main` e online il 2026-12-07), su richiesta di Filippo ("troppa roba, troppo lungo"). Solo sotto i 768 px; tablet e desktop invariati, stesso markup:
  - Work: le 4 card in evidenza diventano un carosello a scorrimento con immagine, titolo e link, più i puntini di posizione (script in `Work.astro`). Sopra i 768 px resta l'effetto "carte impilate" di GSAP;
  - Skills: carosello a scorrimento;
  - Education: lauree senza descrizione e senza testo della tesi (resta il link); certificazioni come righe semplici;
  - About: niente foto. Un `<picture>` con una sorgente vuota sotto i 768 px evita anche il download (il `loading="lazy"` da solo non bastava);
  - `--section` a 3,5rem sotto i 768 px (vale anche per le pagine progetto).
  - Risultato a 390 px: da 13,9 a 7,8 schermate.
  - Filippo non ha scelto la griglia 2×2 per i numeri di About.
  - Bug segnalato da Filippo su iPhone/Safari: "la card si ingrandisce mentre sposto le card". Causa vera, scoperta dalle sue risposte ("si apre il progetto"): Safari prendeva alcuni swipe per un tocco sul link che copre tutta la card (`.stack-link::after`). Si apriva il progetto, e la transizione animata della copertina (`view-transition-name: cover-…`) sembrava la card che si ingrandisce.
    - Soluzione in `Work.astro`: il carosello ignora il clic se nello stesso gesto il dito si è spostato di più di 10 px, o se il carosello ha scorso negli ultimi 300 ms. Verificato in Chrome con gesti touch veri: gli swipe non aprono più il progetto, il tocco sì.
    - Tentativi precedenti, rimasti perché innocui: niente zoom GSAP delle copertine sotto i 768 px; `touch-action: manipulation` su `html`, `.stack` e `.bento`.
    - Dopo questa correzione Filippo vedeva ancora "allargarsi ad ogni tocco": era l'animazione stessa della copertina verso la pagina progetto. Sotto i 768 px è stata tolta (`view-transition-name: none !important` in `global.css`); resta la dissolvenza della pagina. Su desktop l'animazione c'è ancora.
    - Lo screenshot di Filippo ha poi mostrato la causa vera: la card diventava davvero più larga dello schermo, senza aprire il progetto. Ipotesi: in Safari la copertina 16:10 rimandava la sua altezza nella larghezza minima della card, che cresceva a ogni ricalcolo del layout. Soluzione: `.stack-item` con `min-width: 0`, `max-width: 86%` e `contain: inline-size` sotto i 768 px. In WebKit automatizzato le card restano a 301 px dopo scorrimenti e ridimensionamenti, ma il bug lì non si riproduceva nemmeno prima.
    - **Confermato da Filippo sul suo iPhone il 2026-12-07: "ora funziona"** (commit `c41e0f4`).
- **2026-12-07 — Skills ed Education su smartphone** sul ramo `mobile-skills-edu` (commit `6c50197`, unito a `main` e online il 2026-12-07), su richiesta di Filippo ("migliorare e modernizzare"). Solo sotto i 768 px, stesso markup:
  - Skills: carosello sistemato (scelta di Filippo, al posto di lista o pillole). Card alte quanto il loro contenuto, larghezza bloccata come in Work, puntini di posizione; "Additional tools" e "Languages" come righe semplici con l'etichetta sopra, senza riquadri tratteggiati.
  - Education: tessere "bento" (Filippo voleva "qualcosa di più moderno"; scartate linea del tempo, card pulite, voto in primo piano, badge, carosello). Tessera larga per la magistrale con il voto grande a gradiente e il link alla tesi; tessera larga per la triennale; le due certificazioni come tessere affiancate, senza riquadro esterno.
  - About: tolta su tutti i dispositivi la griglia dei numeri (R², ROC AUC, 110/110, 3 feature YOLO), su richiesta di Filippo. I dati restano in `stats` di `site.ts`. Homepage a 390 px: 7,4 schermate.
  - I puntini dei caroselli ora sono condivisi: classe `.carousel-dots` in `global.css` e `src/scripts/carousel-dots.ts`. In fondo al carosello si accende sempre l'ultimo puntino.
- **2026-12-09 — Hero:** tolta su tutti i dispositivi la lista "Computer Vision / Generative AI / Predictive ML" sotto "Applied AI for real…", su richiesta di Filippo (ramo `claude/lucid-pasteur-qtu1go`). Verificato con Playwright/Chromium a 390, 820 e 1440 px, nessun errore in console (plugin chrome-devtools-mcp non disponibile nella sessione cloud).
- **2026-12-09 — Header fisso su smartphone:** sotto i 768 px la barra non si nasconde più scorrendo verso il basso (`initChrome` in `motion.ts`), su segnalazione di Filippo. Tablet e desktop invariati: si nasconde scendendo e riappare risalendo. Verificato con Playwright/Chromium (profilo iPhone 13 e 1440 px).
- **2026-12-09 — Experience compatta su smartphone** (scelta di Filippo tra fisarmonica, card tipo Wallet e barra degli anni: ha scelto la barra). Solo sotto i 768 px, stesso markup; tablet e desktop invariati:
  - in alto una barra degli anni (tipo Gantt): un segmento per lavoro, lungo quanto è durato, da gennaio dell'anno del primo lavoro fino a "Now". Toccando un segmento si apre la card di quel lavoro;
  - sotto, le card dei lavori in un carosello a scorrimento, in ordine cronologico come la barra (`flex-direction: row-reverse`: all'inizio si vede il lavoro attuale, si scorre verso sinistra per i precedenti). Il segmento attivo segue lo scorrimento;
  - le date vengono dai nuovi campi `start` / `end` (`YYYY-MM`, `end: null` = in corso) delle esperienze in `site.ts`: **aggiungendo un lavoro vanno compilati**. Il calcolo è in `src/scripts/gantt.ts`, rifatto anche nel browser, così il lavoro in corso cresce anche senza nuova build;
  - l'altezza della sezione non cresce più con il numero di lavori: 1,17 schermate (prima 1,51 con 2 lavori, +0,7 per ogni lavoro).
  - Online il 2026-12-09 (commit `5fac7ae`). **Confermato da Filippo sul suo iPhone: "funziona".**
- **2026-12-09 — Pagine progetto senza copertina in cima**, su richiesta di Filippo, su tutti i dispositivi. Tolto il blocco `.case-cover` (immagine e badge `signal`) da `src/pages/projects/[slug].astro`. Ogni copertina compare già nel testo del progetto, quindi nessuna immagine è sparita. `cover`, `coverAlt` e `signal` restano nei file MDX perché li usano le card della homepage. La transizione animata della copertina dalla homepage alla pagina progetto (desktop) non ha più l'immagine di arrivo: resta la dissolvenza.
- **2026-12-09 — Zoom delle immagini nelle pagine progetto**, su richiesta di Filippo. Il lightbox (aperto toccando una `Figure`) ora è a tutto schermo e si ingrandisce:
  - smartphone: pinch a due dita, trascinamento con un dito, doppio tocco per ingrandire o tornare indietro;
  - PC: pinch sul trackpad (in Chrome/Edge/Firefox arriva come `wheel` con `ctrlKey`, in Safari come `gesturestart`/`gesturechange`), scorrimento a due dita o rotellina per spostarsi, doppio clic;
  - pulsanti −/+ con la percentuale, tasti `+` `-` `0` e frecce, Esc e tocco fuori dall'immagine per chiudere;
  - si apre con l'immagine già caricata nella pagina, poi passa al file originale per lo zoom. Lo zoom massimo è circa 2× i pixel reali dell'immagine (tra 2× e 6×): oltre si vedrebbe solo sfocato;
  - codice in `src/scripts/lightbox.ts`; sullo stage `touch-action: none`, così il pinch ingrandisce l'immagine e non la pagina;
  - bug trovato e corretto nei test: su smartphone il tocco fuori dall'immagine chiudeva il lightbox e il clic che segue il tocco apriva la figura sotto. Ora si chiude sull'evento `click` dello stage;
  - testato in Chromium con tocchi multipli simulati (CDP) e Ctrl+rotellina. I gesti Safari (trackpad Mac, iPhone) **non** sono testati qui.
  - Online il 2026-12-09 (commit `ee4ccc0`, insieme alla rimozione delle copertine). **Confermato da Filippo: "funziona".**
- **2026-12-09 — Hero più vicina all'header su smartphone**, su segnalazione di Filippo ("troppo staccata"). Sotto i 768 px la hero non è più alta quanto lo schermo con il contenuto in basso: il contenuto parte a `--nav-h + 1.75rem` e la hero è alta quanto il contenuto. Prima lo spazio vuoto sotto l'header cresceva con l'altezza del telefono (circa 100 px su iPhone 13, oltre 230 su 15 Pro Max). Ora sotto la hero si vede l'inizio del marquee. Tablet e desktop invariati. Online (commit `556027c`); **Filippo: "mi piace"**.
- **2026-12-09 — Education come wallet stile iPhone su smartphone**, su richiesta di Filippo (sostituisce le tessere "bento" del 2026-12-07). Solo sotto i 768 px, stesso markup, desktop invariato:
  - le 4 card (2 lauree + 2 certificazioni) sono impilate: di ognuna si vede la fascia in alto (ente, date, titolo), la magistrale con il 110/110 è davanti e intera. Ordine dall'alto: certificazione più recente, l'altra certificazione, triennale, magistrale (`--o` in `Education.astro`). Ogni card ha il suo colore (`--ch`);
  - un tocco su una card la porta in cima, intera; le altre scendono in una pila stretta sotto. Un tocco sulla pila o sulla card aperta (fuori dai link) richiude. I link (Coursera, tesi) funzionano solo sulla card aperta;
  - la classe `.is-wallet` la aggiunge lo script: senza JS resta il layout normale e niente resta coperto;
  - posizione con `top`/`left`/`right`, non con transform: il reveal di GSAP scrive `transform` e azzera anche `translate` e `scale` (scoperto nei test: le card finivano tutte sovrapposte);
  - bug trovato nei test e corretto: toccare una card chiusa dava il focus al link, il gestore per la tastiera (`focusin`) apriva la card e lo stesso tocco apriva Coursera. Ora `focusin` agisce solo con `:focus-visible` (tastiera);
  - sezione a 390 px: wallet alto circa 405 px chiuso e 294 px con una card aperta.
  - Online (commit `c89cee6`). **Filippo: "mi piace".**
- **2026-12-09 — Revisione smartphone** chiesta da Filippo ("ce altro da migliorare?"). Proposte, in ordine: (1) header quasi opaco su smartphone, perché ora che resta fisso il testo si vede attraverso; (2) aree di tocco ≥ 44 px per link piccoli (email e "Search ⌘K" nel menu, "All projects", "All repositories on GitHub", "View thesis case study"), e "Search" senza ⌘K su telefono; (3) togliere o ridurre il cerchio "Get in touch", doppione della card Email; (4) pagine progetto più navigabili; (5) etichette mono da 10 a 11 px. Filippo ha scelto prima la 4, poi 1, 2 e 3. **Resta aperta solo la 5** (etichette a 11 px).
- **2026-12-09 — Pagine progetto navigabili sotto i 1100 px** (punto 4):
  - la colonna laterale non va più in fondo: con `display: contents` su `.case-side` e `.case-side-inner` i suoi riquadri entrano nella griglia del corpo, prima del testo (Tech stack, Project focus o risultati, nota di riservatezza, "Private code"/repository). Stesso markup del desktop;
  - l'indice "On this page" diventa una barra orizzontale di pillole, `sticky` sotto l'header (sui tablet sale a `top: 0` quando l'header si nasconde, con `body:has(.nav.is-hidden)`). La pillola della sezione letta si accende e la barra scorre per mostrarla;
  - toccando una pillola il titolo atterra subito sotto la barra. Attenzione: `lenis.scrollTo(elemento)` sottrae già `scroll-margin-top` del titolo e `scroll-padding-top` di `html`, quindi l'offset passato li compensa;
  - `grid-template-columns: minmax(0, 1fr)` sul corpo: senza, la barra larga quanto tutte le pillole allargava la colonna;
  - la lunghezza totale della pagina non cambia (circa 11,7 schermate su Processing Times), cambia la navigazione. Desktop invariato.
- **2026-12-09 — Punti 1, 2 e 3 della revisione smartphone:**
  - (1) sotto i 768 px l'header, quando si scorre, ha lo sfondo pieno `var(--bg)`: a 0,92 di opacità i titoli grandi si vedevano ancora attraverso. Tablet e desktop restano trasparenti con sfocatura;
  - (2) classe globale `.tap-target` in `global.css`: con `pointer: coarse` uno pseudo-elemento `::after` invisibile allarga l'area di tocco di 0,8rem sopra e sotto (circa 44 px), senza cambiare aspetto e impaginazione. Usata su email e "Search" del menu, "All projects", "All repositories on GitHub", "View thesis case study". Non si usa il padding perché `.link-arrow` disegna la sottolineatura come sfondo sul bordo basso. Su touch screen il pulsante del menu dice "Search" (lo span "⌘K" è nascosto con `hover: none`);
  - (3) sotto i 768 px il cerchio "Get in touch" del footer è nascosto: era un doppione della card Email subito sotto. Tablet e desktop lo mostrano ancora.
  - Online (commit `32f3ca9`). **Confermato da Filippo sul suo iPhone: "funziona".**
- **2026-12-09 — Skills come grafo "neurale"**, scelta di Filippo tra le idee proposte (pillole + pannello, nuvola di strumenti, grafo, skill collegate ai progetti). Su tutti i dispositivi, stesso markup: `src/scripts/skill-graph.ts` ridispone i titoli delle aree e i chip che già ci sono, e disegna le linee in un SVG dietro:
  - desktop (≥ 1024 px, `.is-radial`): le 6 aree su un anello interno, gli strumenti su due anelli esterni nello spicchio della loro area. Gli strumenti presenti in due aree (PyTorch, MLflow) compaiono una volta sola, a metà tra le due, con due linee; l'ordine delle aree sull'anello è scelto per tenere vicine quelle che condividono strumenti. Passando sopra un'area (o con il focus da tastiera) si accendono i suoi strumenti e le linee, con "impulsi" animati; passando sopra uno strumento si accendono le sue aree; un clic fissa la selezione;
  - sotto i 1024 px (`.is-neuron`), "un neurone alla volta": la prima versione (pillole + nuvola di strumenti) a Filippo sembrava "da smartphone non molto utile"; tra le alternative proposte (stack a livelli, vista codice, neurone, fisarmonica) ha scelto il neurone. L'area scelta sta al centro e i suoi strumenti su due archi sopra e sotto, disposti come righe centrate così non si sovrappongono e non escono dallo schermo (verificato per tutte le 6 aree a 390 px). Frecce ← →, 6 puntini (pulsanti da 24×44 px) e swipe orizzontale (`touch-action: pan-y`, lo scorrimento verticale resta libero) per cambiare area; ordine come sull'anello del desktop. Le aree non mostrate sono solo trasparenti (gli screen reader leggono ancora tutta la lista) e i loro pulsanti escono dall'ordine del Tab. Etichette nuove (solo screen reader): "Previous skill area", "Next skill area";
  - i titoli delle aree diventano `<button aria-pressed>` (creati dallo script dentro l'`h3`). I nodi spenti del desktop cambiano colore, non opacità, così le linee non si vedono attraverso;
  - l'SVG delle linee è figlio diretto della lista con `data-reveal-stagger`: la regola globale `.js [data-reveal-stagger] > * { opacity: 0 }` lo nascondeva (scoperto nei test); il suo stile ora forza `opacity: 1`;
  - senza JS resta la griglia (desktop) o il carosello (smartphone) di prima. Con `prefers-reduced-motion` niente ingresso animato né impulsi;
  - altezza a 390 px: neurone 300 px più frecce; sezione circa 806 px (con il carosello erano circa 660 px, ma servivano 5 swipe).
  - Online (commit `118b0bf`). **Filippo: "mi piace".**
- **2026-12-17 — Nuovo progetto Market FM Bench** sul ramo `market-fm-bench` (commit `70be4de`), su richiesta di Filippo. Unito a `main` e pubblicato il 2026-12-17. Repo pubblico `filippovicentini/market-fm-bench`: benchmark di Chronos e TimesFM contro GARCH e HAR sulla volatilità di 8 mercati, 2018–2026.
  - Case study in `src/content/projects/market-fm-bench.mdx`; testi e numeri presi da README e `docs/writeup.md` del repo. Figure copiate da `results/figures/` in `src/assets/images/market-fm-bench/`; la heatmap è ritagliata al solo pannello "2018–2026, 1 day ahead", perché intera (5:1) era illeggibile.
  - Ordine scelto da Filippo: Market FM Bench è 04 in evidenza al posto di Random Walks; Random Walks passa a 06, non in evidenza; Robotics scala a 07. Copertina: grafico dello shock di novembre sul Nasdaq (scelta di Filippo).
  - Verificato con chrome-devtools-mcp a 1440, 820 e 390 px, con reduced motion e nella palette ⌘K; nessun errore in console.
  - Filippo ha chiesto di pubblicare senza commentarle; restano da confermare: le etichette nuove `context: Personal research`, `meta.context` "Personal research project · open source (MIT)", il ruolo, `cardTitle` "Foundation models vs. 40 years of econometrics.", `signal` "8 markets · 2018–2026" e `hue: 96` (verde lime).
- [ ] Far approvare a Filippo le frasi nuove che non erano nel vecchio sito:
  - testo contatti ("Open to conversations…") in `Footer.astro`;
  - testi della pagina 404.
- [ ] Idee possibili, solo se Filippo le vuole:
  - versione italiana del sito;
  - immagini di copertina per Amazon e Robotics;
  - Cloudflare Web Analytics.
