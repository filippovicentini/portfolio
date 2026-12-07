# Filippo Vicentini — AI/ML Portfolio

Personal portfolio focused on applied AI and Machine Learning: Computer Vision, predictive modeling, Generative AI and industrial applications.

Built with [Astro](https://astro.build), GSAP, Lenis and Three.js. Deployed on Cloudflare Pages from the `main` branch.

## Run locally

Requires Node 22.23+ (see `.node-version`).

```bash
npm install
npm run dev       # http://localhost:4321 with hot reload
npm run build     # static output in dist/
npm run preview   # serve the built site
```

## Where things live

```text
src/
├── content/projects/*.mdx   ← one file per case study (text, metrics, figures)
├── data/site.ts             ← profile, experience, skills, education, links
├── assets/                  ← photo and project images (auto-converted to WebP)
├── components/
│   ├── home/                ← homepage sections (Hero, About, Work, …)
│   ├── case/                ← building blocks used inside case studies
│   └── Nav, Footer, CommandPalette, Cursor, Icon
├── layouts/Base.astro       ← <head>, SEO / Open Graph, shared chrome
├── pages/                   ← index, projects/[slug], 404
├── scripts/
│   ├── motion.ts            ← smooth scroll + all scroll/pointer animations
│   ├── neural.ts            ← WebGL neural network in the hero
│   ├── cursor.ts, palette.ts
└── styles/global.css        ← design tokens and base styles
public/                      ← CV, favicon, og.jpg, robots.txt
```

## Common edits

**Update the CV** — replace `public/cv-filippo-vicentini.pdf` keeping the same name.

**Update the photo** — replace `src/assets/filippo.jpg`.

**Change experience, skills, education or links** — edit `src/data/site.ts`. Every section and the command palette update automatically.

**Add a project**

1. Put its images in `src/assets/images/<project>/`.
2. Copy an existing file in `src/content/projects/` and rename it — the file name becomes the URL (`/projects/<file-name>`).
3. Fill in the frontmatter. `featured: true` shows it as a large card on the homepage; `order` sets its position and the previous/next navigation; `hue` sets its accent color.
4. Write the case study in Markdown, using `<Figure>`, `<Metrics>`, `<Steps>`/`<Step>` and `<Callout>` where useful.

The homepage cards, project page, command palette and sitemap are generated from that one file.

## Animation hooks

Add these attributes to any element; `src/scripts/motion.ts` handles them:

| Attribute | Effect |
| --- | --- |
| `data-reveal` | fade/slide in on scroll (`data-delay="0.2"` optional) |
| `data-reveal-stagger` | reveal children one after another |
| `data-split` / `data-split="chars"` | line or letter-by-letter text reveal |
| `data-scrub-words` | words light up while scrolling |
| `data-count="0.93" data-decimals="2"` | animated counter |
| `data-magnetic`, `data-tilt`, `data-spotlight` | pointer effects |
| `data-parallax`, `data-wipe` | scroll parallax and clip reveal for media |
| `data-cursor="Label"` | custom cursor label on hover |

All motion is disabled automatically for users with "reduce motion" enabled.

## Deployment

Cloudflare Pages builds every push:

- **Build command:** `npm run build`
- **Build output directory:** `dist`

Pushing to `main` updates the live site; any other branch gets a preview URL.

---

© Filippo Vicentini
