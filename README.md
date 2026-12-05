# ateflaw.com — Mohamed Atef

Source of the site served at **https://ateflaw.com**. It is a static site: plain HTML, CSS and a little JavaScript. No build step, no bundler, no CDN dependencies. Hosting is a Cloudflare Worker with static assets (project `spring-sunset-9019`).

## What is here

```
index.html            root page of ateflaw.com
style.css             root page styles
assets/               root page images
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

1. Open the Cloudflare dashboard, Workers & Pages, project `spring-sunset-9019`, production, and upload the static files.
2. Every upload must contain the **full** file set: root files, `assets/`, and the whole `profile/` tree including fonts and images. A partial upload removes whatever is missing.
3. `index.html`, `style.css` and `assets/article-*.png` at the root belong to the existing site. Change them only on purpose.
4. Check the result at `https://ateflaw.com/profile/?v=<n>` and `https://ateflaw.com/profile/cv.pdf`.

## Contributing

Changes go through a branch and a pull request for Mohamed's review. Please do not push to `main` directly.
