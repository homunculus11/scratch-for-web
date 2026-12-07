import { defineConfig } from "vite";
import { fileURLToPath } from "node:url";

const pages = ["index.html", "pages/learn.html", "pages/documentation.html"];

export default defineConfig({
    base: "./",
    // Each navbar destination is an HTML entry; unknown paths return 404.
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
                "**/documentation/**",
                "**/.agents/**",
                "**/config/**",
                "**/tools/**",
            ],
        },
        watch: {
            ignored: ["**/documentation/**", "**/.agents/**"],
        },
    },
    preview: { host: "127.0.0.1", port: 5173, strictPort: true },
});
