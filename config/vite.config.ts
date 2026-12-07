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

// The reference mirror at the project root is never served or watched.
const referenceMirror = [
    "**/documentation/html/**",
    "**/documentation/css/**",
    "**/documentation/javascript/**",
    "**/documentation/shared/**",
    "**/documentation/sources/**",
    "**/documentation/tools/**",
    "**/documentation/README.md",
    "**/documentation/index.html",
    "**/documentation/mdn-page-index.json",
];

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
