import babel from "@rolldown/plugin-babel";
import tailwindcss from "@tailwindcss/vite";
import { tanstackRouter } from "@tanstack/router-plugin/vite";
import basicSsl from "@vitejs/plugin-basic-ssl";
import react, { reactCompilerPreset } from "@vitejs/plugin-react";
import { defineConfig } from "vite";
import { viteSingleFile } from "vite-plugin-singlefile";
import svgrPlugin from "vite-plugin-svgr";

import pkg from "./package.json" with { type: "json" };

export default defineConfig({
  build: {
    outDir: "build",
  },
  server: {
    proxy: {
      "/api": "https://xxxx.marvintest.vito.be/",
      "/auth-api": "https://xxxx.marvintest.vito.be/",
      "/guppy": {
        target: "https://krm.marvintest.vito.be",
        changeOrigin: true,
        // keep path as-is; remove if you need rewriting
        // rewrite: (p) => p,
        bypass(req) {
          const url = req.url ?? "";
          const accept = String(req.headers.accept ?? "");
          const isHtmlNav = accept.includes("text/html");

          // Let Vite handle dev assets/HMR under the base
          if (
            url.startsWith("/guppy/admin/assets") ||
            url.startsWith("/guppy/admin/@") || // HMR helpers
            url.startsWith("/@vite") // dev client
          ) {
            return url;
          }

          // Serve SPA for these routes (HTML navigations only)
          if (
            isHtmlNav &&
            /^\/guppy\/admin(?:\/(?:(?:layers|maps|stats)))/.test(url)
          ) {
            return "/index.html";
          }

          // Otherwise: proxy to API
          // (XHR/fetch usually has Accept */* or application/json)
        },
      },
      "/geoserver": "https://xxxx.marvintest.vito.be/",
      "/files": "https://xxxx.marvintest.vito.be/",
    },
  },
  define: {
    APP_VERSION: JSON.stringify(process.env.npm_package_version),
    APP_RELEASE_DATE: JSON.stringify(pkg.config?.date ?? ""),
  },
  resolve: { tsconfigPaths: true },

  plugins: [
    {
      name: "html-version",
      transformIndexHtml(html: string) {
        return html.replace("%APP_VERSION%", pkg.version);
      },
    },
    basicSsl(),
    svgrPlugin(),
    tailwindcss(),
    tanstackRouter({ target: "react", autoCodeSplitting: true }),
    react(),
    babel({ presets: [reactCompilerPreset()] }),
    viteSingleFile(),
  ],
});
