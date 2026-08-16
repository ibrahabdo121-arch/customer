/**
 * Copies local browser dependency builds from node_modules into
 * /vendor, so index.html can load them locally instead of from a CDN.
 *
 * Usage:
 *   npm install
 *   npm run vendor
 *
 * Then point index.html at the local copies (see the comment above the
 * <script> tags in index.html).
 */
const fs = require("fs");
const path = require("path");

const root = path.join(__dirname, "..");
const vendorDir = path.join(root, "vendor");

const files = [
    { from: "node_modules/pdf-lib/dist/pdf-lib.min.js", to: "vendor/pdf-lib.min.js" },
    { from: "node_modules/jszip/dist/jszip.min.js", to: "vendor/jszip.min.js" }
];

fs.mkdirSync(vendorDir, { recursive: true });

let missing = false;
for (const file of files) {
    const from = path.join(root, file.from);
    const to = path.join(root, file.to);
    if (!fs.existsSync(from)) {
        console.error(`Missing ${file.from} — did "npm install" run first?`);
        missing = true;
        continue;
    }
    fs.copyFileSync(from, to);
    console.log(`Copied ${file.from} -> ${file.to}`);
}

if (missing) process.exit(1);
console.log("Done. Update the <script> tags in index.html to load from /vendor.");
