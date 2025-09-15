import { defineConfig } from "vite";
import solidPlugin from "vite-plugin-solid";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

import UnocssPlugin from "@unocss/vite";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

export default defineConfig({
    plugins: [solidPlugin(), UnocssPlugin()],
    server: {
        port: 5173,
        proxy: {
            "/api": {
                target: "http://127.0.0.1:8000",
                changeOrigin: true,
                secure: false,
            },
        },
    },
    build: {
        target: "esnext",
    },
    resolve: {
        alias: {
            "@": resolve(__dirname, "./src"),
        },
    },
});
