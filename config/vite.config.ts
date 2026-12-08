import { readdirSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { defineConfig } from "vite";

// Every Documentation page is an entry: the overview plus its subpages.
const projectRoot = new URL("../", import.meta.url);

const collect = (relative: string): string[] =>
    readdirSync(new URL("pages/" + relative, projectRoot), {
        withFileTypes: true,
    }).flatMap((entry) =>
        entry.isDirectory()
            ? collect(relative + entry.name + "/")
            : entry.name.endsWith(".html")
              ? ["pages/" + relative + entry.name]
              : [],
    );

const pages = ["index.html", ...collect("")];

// The reference mirror at the project root is never served or watched. Each
// pattern is resolved to an absolute path so it cannot also match the app's
// own pages/documentation/ tree (which contains a css/ directory too).
const mirrorPath = (pattern: string): string =>
    fileURLToPath(new URL("../documentation/" + pattern, import.meta.url)).replace(
        /\\/g,
        "/",
    );

const referenceMirror = [
    "html/**",
    "css/**",
    "javascript/**",
    "shared/**",
    "sources/**",
    "tools/**",
    "README.md",
    "index.html",
    "mdn-page-index.json",
].map(mirrorPath);

export default defineConfig({
    base: "./",
    // Each navbar destination and documentation page is an HTML entry.
    appType: "mpa",
    publicDir: false,
    // Scan only the app, never the large local reference mirror.
    optimizeDeps: { entries: pages },
    build: {
        rolldownOptions: {
            input: pages.map((page) =>
                fileURLToPath(new URL("../" + page, import.meta.url)),
            ),
        },
    },
    server: {
        host: "127.0.0.1",
        port: 5173,
        strictPort: true,
        fs: {
            deny: [
                ".env",
                ".env.*",
                "*.{crt,pem}",
                "**/.git/**",
                "**/.agents/**",
                "**/config/**",
                "**/tools/**",
                ...referenceMirror,
            ],
        },
        watch: {
            ignored: ["**/.agents/**", ...referenceMirror],
        },
    },
    preview: { host: "127.0.0.1", port: 5173, strictPort: true },
});
