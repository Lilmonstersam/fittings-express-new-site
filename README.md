# Fittings Express  -  homepage & nav redesign mockup

Static HTML/CSS/JS mockup of a redesigned Fittings Express site, focused on:

1. A **unified header** used on every page (replacing the inconsistent homepage vs inner-page nav on the live site).
2. A **homepage** built around three clear user intents: Shop · Quote · Service.
3. **Two new pages**  -  `/quote/` and `/book-service/`  -  with intent-specific forms.
4. A **refreshed `/products/`** landing page proving the new nav works on inner pages.

No framework, no build step, no backend. Plain HTML + one CSS file + two small JS files.

## Pages

| Path | Purpose |
| --- | --- |
| `/` | Redesigned homepage |
| `/quote/` | Quote-request form (compressors, installs, bulk) |
| `/book-service/` | Service-booking form (with 24/7 emergency toggle) |
| `/products/` | Shop landing using the new header |

## Local preview

From this directory:

```bash
python3 -m http.server 8080
```

Then open <http://localhost:8080>.

## Deploy to GitHub Pages

This folder is designed to be pushed to <https://github.com/Lilmonstersam/fittings-express-new-site>, which auto-deploys via GitHub Actions to <https://lilmonstersam.github.io/fittings-express-new-site/>.

### One-time GitHub setup

1. Repo → **Settings → Pages** → set **Source** to **GitHub Actions**.
2. Repo → **Settings → Actions → General → Workflow permissions** → confirm "Read and write permissions" is selected.

### Push

From inside this `build/` folder, treat it as the repo root:

```bash
git init
git remote add origin https://github.com/Lilmonstersam/fittings-express-new-site.git
git branch -M main
git add -A
git commit -m "feat: initial homepage + unified nav mockup"
git push -u origin main
```

The workflow in `.github/workflows/deploy.yml` runs automatically and publishes the site.

## File structure

```
.
├── index.html                 Homepage
├── quote/index.html           Quote form stub
├── book-service/index.html    Service-booking stub
├── products/index.html        Products landing
├── assets/
│   ├── logo.svg               Downloaded from live site (brand blue = #0072BB)
│   ├── css/styles.css         Single stylesheet
│   └── js/
│       ├── nav.js             Mega menu, mobile drawer, focus trap
│       └── forms.js           Chips + emergency callout toggle
├── .github/workflows/deploy.yml
├── .nojekyll                  Keeps Jekyll off Pages
├── robots.txt                 Disallows all crawlers (this is a mockup)
├── README.md
└── CHANGELOG.md
```

## Notes on the brand

- The brief assumed brand blue `#0A4A8F`. The actual logo SVG uses **`#0072BB`**  -  the CSS `--brand-blue` variable in `assets/css/styles.css` matches that.
- Accent orange is `#F39200` per brief, used only for the primary "Book a Service" CTA.

## What's intentionally not built

- No backend form submission (the mockup's forms POST to `#` and show a "not wired" hint on submit).
- No e-commerce  -  Shop links bounce out to the existing live WooCommerce pages.
- No real product imagery  -  `/products/` and the homepage compressor band use icon placeholders that production builds would swap for photography.
- Testimonials are placeholder text marked with an HTML comment.

## Accessibility & performance

- Skip-to-content link, focus-visible rings, ARIA-labelled mega menu, focus-trapped mobile drawer, `prefers-reduced-motion` respected.
- Fonts via bunny.net (privacy-friendly), `font-display: swap`.
- No carousel libraries, no jQuery, single CSS file, defer'd JS.
- Robots.txt blocks indexing  -  remove before any production launch.

## Browser support

Modern evergreen browsers (Chrome, Edge, Firefox, Safari). CSS uses custom properties, `clamp()`, and `aspect-ratio`  -  no IE11.
