# Third-party licenses

FileFlow uses three open-source libraries. Their full license text is
included with the packages themselves (`node_modules/pdf-lib/LICENSE.md`,
`node_modules/jszip/LICENSE.markdown`, and `node_modules/pdfjs-dist/LICENSE`
after `npm install`) — use those files as the authoritative copy for
redistribution. Summaries:

## pdf-lib

- Version: 1.17.1
- License: MIT
- Homepage: https://pdf-lib.js.org/
- Loaded from: jsDelivr CDN (see `index.html`)

MIT is a permissive license: you may use, copy, modify, and
redistribute pdf-lib (including inside a commercial/white-label
product) as long as the original copyright and permission notice are
retained. No warranty is provided.

## pdf.js (pdfjs-dist)

- Version: 3.11.174
- License: Apache License 2.0
- Homepage: https://mozilla.github.io/pdf.js/
- Loaded from: jsDelivr CDN (see `index.html`)
- Used for: rendering page thumbnails and the full-size page preview in the Split PDF tool

Apache-2.0 is a permissive license: you may use, copy, modify, and
redistribute pdf.js (including inside a commercial/white-label
product) as long as you retain the copyright notice and state
significant changes you made to it. No warranty is provided, and the
license includes an express patent grant from contributors.

## JSZip

- Version: 3.10.1
- License: Dual-licensed — MIT **or** GPLv3, at your choice
- Homepage: https://stuk.github.io/jszip/
- Bundled locally in `/vendor`

For a closed-source or white-label commercial build, use JSZip under
the **MIT** option rather than GPLv3, since GPLv3 would require
derivative works to also be distributed under the GPL. Under MIT you
may use, copy, modify, and redistribute JSZip as long as the copyright
and permission notice are retained. No warranty is provided.

JSZip's own dependency, Pako, is also MIT licensed.

---

Before shipping to a customer, copy the actual `LICENSE` files from
`node_modules/pdf-lib`, `node_modules/pdfjs-dist`, and `node_modules/jszip`
into this repository (e.g. `/vendor/pdf-lib-LICENSE.md`,
`/vendor/pdfjs-LICENSE.md`, `/vendor/jszip-LICENSE.md`) so the exact
upstream text travels with the code — this file is a summary, not a
substitute for that.
