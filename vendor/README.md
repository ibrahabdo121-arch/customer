# FileFlow local vendor

Bundled locally:
- `jszip.min.js` — JSZip 3.10.1

The build loads pdf-lib 1.17.1 and pdfjs-dist 3.11.174 from a pinned
jsDelivr CDN URL (see `index.html`). JSZip is bundled locally. This
means the first load still requires network access for pdf-lib and
pdf.js; it is not a strict zero-network package. The service worker
(`sw.js`) allow-lists `cdn.jsdelivr.net`, so after one successful
online visit those two CDN scripts are cached and the app keeps
working offline on repeat visits — but the very first load still
needs a network connection.

For a fully offline/zero-network distribution (no network needed even
on first load), add the pdf-lib and pdfjs-dist browser builds to this
directory and update the corresponding `<script>` tags in `index.html`
(and the `pdfjsLib.GlobalWorkerOptions.workerSrc` line near the top of
`script.js`, which also points at a CDN worker file) to load from
`/vendor` instead.
