import { defineConfig } from "vite";

export default defineConfig({
    base: "./",
    // Tabs are local UI state; unknown paths should return 404.
    appType: "mpa",
    publicDir: false,
    // Scan only the app, never the large local reference mirror.
    optimizeDeps: { entries: ["index.html"] },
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
