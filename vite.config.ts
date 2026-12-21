import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import path from "path";
import { pathToFileURL } from "node:url";
import { defineConfig, Plugin } from "vite";

async function loadApiMiddleware() {
  const middlewarePath = path.resolve(
    import.meta.dirname,
    "server/api/middleware.ts",
  );
  const { tsImport } = await import("tsx/esm/api");
  const { createApiMiddleware } = await tsImport(
    pathToFileURL(middlewarePath).href,
    import.meta.url,
  );
  return createApiMiddleware();
}

function panahApiPlugin(): Plugin {
  return {
    name: "panah-sqlite-api-plugin",
    apply: "serve",
    async configureServer(server) {
      server.middlewares.use(await loadApiMiddleware());
    },
    async configurePreviewServer(server) {
      server.middlewares.use(await loadApiMiddleware());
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
