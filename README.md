# FileFlow — v2.8

Simple, private file tools that run entirely in your browser. No
uploads, no accounts, no backend.

## Features

- **Merge PDF** — combine multiple PDFs into one
- **Split PDF** — save every page as its own PDF, or open the visual page
  picker (page thumbnails + a full-size preview with page navigation) to
  choose exactly which pages to export and in what order
- **Images to PDF** — turn JPG/PNG/WebP images into a single PDF
- **Convert Image Format** — convert images between JPG, PNG, and WebP
- **Compress Images** — reduce image file size and change JPEG quality (saved as JPG)
- **Resize Images** — resize images with an optional aspect-ratio lock; ON preserves proportions and OFF allows free sizing (saved as JPG)


## v2.8 Release Status

- Current release: **v2.8**.
- Static, client-side application; there is no backend, database, or account system.
- **Split PDF** is fully included: a lazy-loaded, concurrency-limited thumbnail
  picker (renders only pages scrolled into view, a few at a time) plus a
  full-size page preview with Previous/Next navigation and keyboard arrow support.
- **Resize Images** clearly labels the **Aspect ratio** control. ON preserves proportions; OFF allows free sizing, and the lock/unlock icon reflects the current state.

## Privacy model

All processing happens locally in the browser using JavaScript — files
are never uploaded to a server. FileFlow has no backend, no database,
and no accounts, so there's nothing to store even if you wanted to.
Multiple files are packaged into a `.zip` locally (via JSZip) before
download when a tool produces more than one output file.

## Setup

This is a static site — no build step required.

```
# open directly
open index.html

# or serve it locally
npx serve .
```

## Deployment

Upload the project folder to any static host (Netlify, Vercel, GitHub
Pages, S3 + CloudFront, nginx, etc.). There is no server-side code to
run.

The app processes files locally. On normal HTTPS hosting, the service worker caches the app shell **and** the pdf-lib/pdf.js CDN scripts (jsDelivr is explicitly allow-listed in `sw.js`) after the first online visit, so repeat visits work without an internet connection. The very first load still needs network access to fetch those CDN scripts. For a strict zero-network first-load package, bundle the libraries into `/vendor` as described below.

## Customization

Open `script.js` and edit the `CONFIG` object at the top of the file:

```js
const CONFIG = {
    appName: "FileFlow",
    accentColor: null,       // e.g. "#2f6fed"
    heroEyebrow: "PRIVATE · FAST · SIMPLE",
    heroTitle: "Simple tools for",
    heroTitleAccent: "every file.",
    heroSubtitle: "…",
    footerText: "© 2026 FileFlow",
    contactEmail: "hello@example.com"
};
```

This single object controls the product name, accent color, and hero/footer
copy throughout the app — no need to hunt through HTML or CSS for a
white-label rebrand. `script.js` builds the Contact button's mailto/Gmail
links from `CONFIG.contactEmail` at page load. **One exception:** the
Contact modal's link in `index.html` (`#contactEmailLink`) also has that
same address hardcoded as its default `href`, so it briefly shows the old
address until `script.js` runs and overwrites it. Update that `href`
too when you change `CONFIG.contactEmail`, so nothing depends on
JavaScript timing. The About modal copy lives directly in `index.html`
(`#aboutModal`) if you want to adjust it.

## Dependencies

- **[pdf-lib](https://pdf-lib.js.org/)** — creates and modifies PDF
  documents (merge, split, and images-to-PDF)
- **[pdf.js](https://mozilla.github.io/pdf.js/)** — renders page thumbnails
  and the full-size page preview in the Split PDF tool (pdf-lib can edit
  PDFs but cannot render page images)
- **[JSZip](https://stuk.github.io/jszip/)** — packages multiple
  output files into a single `.zip` for download

JSZip is bundled locally in `/vendor`. pdf-lib and pdf.js are both loaded from a pinned jsDelivr CDN URL because the build environment could not retrieve their browser binaries. For strict zero-network first-load behavior, place `pdf-lib.min.js` (v1.17.1) and the pdfjs-dist v3.11.174 browser build (plus its worker file) in `/vendor`, and switch the corresponding script tags in `index.html` — and the `pdfjsLib.GlobalWorkerOptions.workerSrc` line near the top of `script.js` — to those local paths.

See `LICENSES.md` for license details on all three libraries.

## Browser support

Built for current versions of Chrome, Edge, Firefox, and Safari. Uses
`createImageBitmap`, the Canvas API, and Blob/Object URLs, all of
which are well-supported in modern browsers. Older browsers (IE11,
very old mobile browsers) are not supported.

## Limitations

- All processing happens in the browser's memory, so very large files
  or a large number of files can be slow or hit browser memory limits.
  Files are limited to 300 MB each and 600 MB total per operation;
  browser memory and device performance can still affect very large jobs.
- Compressing or resizing images always outputs JPG, which does not
  support transparency. Images-to-PDF preserves PNG transparency when
  the source image isn't already a JPEG.
- This is a client-side tool: it protects files from being *uploaded*
  anywhere, but it doesn't encrypt files on disk or control what the
  user's own device/browser does with them. Don't present it as more
  secure than that.
