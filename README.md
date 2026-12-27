# ateflaw.com — Mohamed Atef

Source of the site served at **https://ateflaw.com**. It is a static site: plain HTML, CSS and a little JavaScript. No build step, no bundler, no CDN dependencies. Hosting is a Cloudflare Worker with static assets (project `spring-sunset-9019`).

## What is here

```
index.html            root page of ateflaw.com (self-contained: no external requests)
assets/               css, self-hosted fonts, images — including case evidence crops
apps/                 one page per lawyer app: meead.html, agenda.html (direct APK links)
style.css             styles of the old root page, kept so nothing 404s
profile/              the profile page — https://ateflaw.com/profile/
  index.html          all page copy lives here (Arabic and English)
  style.css           profile page styles, print rules included
  app.js              language toggle, tabs, reveal motion
  fonts.css, fonts/   self-hosted webfonts (Amiri, IBM Plex Sans Arabic, Reem Kufi)
  img/                ruling scans, certificate, dashboard crop
  cv.pdf              downloadable CV, 2 pages A4
cv-src/               print source for the CV
  cv-print.html       A4 print layout
  build-cv.py         helpers (font and digit handling)
  build-cv.sh         builds cv.pdf with WeasyPrint
```

## The profile page

Arabic is the default and the layout is RTL; the `EN` toggle swaps the copy through `data-en` attributes in `app.js`. Every string on the page is in `profile/index.html`, so text edits are one file. Motion is turned off under `prefers-reduced-motion`.

## The CV

`profile/cv.pdf` is built from `cv-src/cv-print.html` with WeasyPrint, not a headless browser:

```sh
cd cv-src && ./build-cv.sh      # writes cv.pdf, needs weasyprint + Noto Naskh/Sans Arabic
```

Copy the result to `profile/cv.pdf` before deploying. WeasyPrint is deliberate: it writes a real Arabic text layer, so an ATS parser can read the PDF. A browser "print to PDF" produces ligature glyphs that extract as garbage.

## Deploying

The Worker is `spring-sunset-9019` (custom domain `ateflaw.com`). Deploy from the repository root:

```sh
npx wrangler deploy        # reads wrangler.toml, which points at this folder
```

Wrangler is required: the dashboard uploader only accepts HTML, CSS and JS, so it cannot publish the fonts and images this site needs.

Every deploy must contain the **full** file set — root files, `assets/`, `apps/` and the whole `profile/` tree — because a deploy replaces the asset manifest. `profile/` is a separate page: leave it untouched unless the profile itself changes.

Only cropped evidence under assets/img/case-evidence/ is suitable for publication. Do not copy the source case PDFs into this repository. The profile defaults to static Arabic and does not depend on JavaScript or browser storage.

The repository includes a sitemap, canonical metadata, and worker static-asset exclusions. Submit https://ateflaw.com/sitemap.xml and request indexing in the verified Search Console property after deployment.

Check the result at `https://ateflaw.com/`, `https://ateflaw.com/apps/meead.html`, `https://ateflaw.com/apps/agenda.html`, and `https://ateflaw.com/profile/`.

## Contributing

Changes go through a branch and a pull request for Mohamed's review. Please do not push to `main` directly.

## Android downloads

Each app publishes download.json on its dedicated ateflaw-download branch when a stable GitHub release is published or edited, or when its signed release workflow completes. Attach one versioned APK such as agenda-1.2.0.apk or meead-1.2.0.apk to v1.2.0. Agenda also requires the GitHub SHA-256 digest. For delayed uploads, rerun "Publish ATEFLAW download metadata" in the app repository.

The homepage and app pages read these public metadata files on page load. The last working values are cached locally. The [manual sync](https://github.com/matef-hub/ateflaw-site/actions/workflows/downloads.yml) refreshes the static HTML fallback. There is no periodic release check. Keep units outside data-apk spans. Run node tests/downloads.cjs and python .github/scripts/test_downloads.py after changing those elements.
