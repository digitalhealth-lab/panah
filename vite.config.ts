import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import path from "path";
import { defineConfig, Plugin } from "vite";

function panahApiPlugin(): Plugin {
  return {
    name: "panah-sqlite-api-plugin",
    apply: "serve",
    async configureServer(server) {
      const middlewareModule = "./server/api/middleware.ts";
      const { createApiMiddleware } =
        await import(/* @vite-ignore */ middlewareModule);
      server.middlewares.use(createApiMiddleware());
    },
    async configurePreviewServer(server) {
      const middlewareModule = "./server/api/middleware.ts";
      const { createApiMiddleware } =
        await import(/* @vite-ignore */ middlewareModule);
      server.middlewares.use(createApiMiddleware());
    },
  };
}

export default defineConfig(() => {
  return {
    base: "/panah/",
    plugins: [react(), tailwindcss(), panahApiPlugin()],
    resolve: {
      alias: {
        "@": path.resolve(import.meta.dirname, "."),
        "next/navigation": path.resolve(
          import.meta.dirname,
          "./src/shims/next-navigation.ts",
        ),
      },
    },
    server: {
      // Configure HMR WebSocket cleanly under /panah/ base path
      hmr:
        process.env.DISABLE_HMR === "true"
          ? false
          : {
              path: "/panah/",
            },
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === "true" ? null : {},
    },
  };
});
