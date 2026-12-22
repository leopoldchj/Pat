import { defineConfig } from "vite"
import react from "@vitejs/plugin-react"

const backend = process.env.BACKEND_URL ?? "http://127.0.0.1:8000"

export default defineConfig({
    plugins: [react()],
    server: {
        port: 5180,
        strictPort: true,
        // Same origin as in production, where nginx serves both
        proxy: {
            "/api": backend,
            "/ws": { target: backend, ws: true },
        },
    },
    build: {
        chunkSizeWarningLimit: 1600,
        // The game engine rarely changes: apart, it stays in the browser cache from one release to the next
        rolldownOptions: { output: { codeSplitting: { groups: [{ name: "phaser", test: /node_modules[\\/]phaser/ }] } } },
    },
})
