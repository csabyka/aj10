# Lime & Orange – Cloudflare Workers

    npx wrangler deploy                    # a deploy előtt automatikusan lefut a node scripts/build.mjs
    npx wrangler secret put ICAL_LIME      # ide másold a Booking iCal linket
    npx wrangler secret put ICAL_ORANGE    # ha lesz Orange naptár

## Felépítés

- `src/template.html` – az oldal sablonja (HTML, CSS, JS, JSON-LD). **Ezt szerkeszd, ne a `public/<nyelv>/index.html`-t.**
- `src/i18n.json` – minden szöveg hu/en/de nyelven: oldaltartalom, `title`, `desc` (meta description), FAQ, értékelés-badge, lábléc cím + NTAK, JSON-LD szövegek.
- `scripts/build.mjs` – ebből generálja a `public/hu/`, `public/en/`, `public/de/` oldalakat és a `public/sitemap.xml`-t (hreflang-gal). Kézzel: `node scripts/build.mjs`.
- `src/worker.js` – `/api/availability` (iCal → JSON) és a `/` átirányítása a nyelvi oldalra (`lang` süti → Accept-Language → alapértelmezett: hu).

URL-ek: `/hu/`, `/en/`, `/de/`. Nyelvváltáskor az URL, a `<title>`, a `<meta name="description">` és az OG-címkék is frissülnek.

Képek: public/img/<haz>_<nev>.webp, a lista a `src/template.html`-ben a PH objektum.
