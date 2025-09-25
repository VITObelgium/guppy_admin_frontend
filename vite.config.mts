import { tanstackRouter } from "@tanstack/router-plugin/vite";
import basicSsl from "@vitejs/plugin-basic-ssl";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";
import svgrPlugin from "vite-plugin-svgr";
import viteTsconfigPaths from "vite-tsconfig-paths";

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
          // do NOT proxy /guppy/admin and all its subpaths
          if (
            /^\/guppy\/admin(\/|\/layers|\/maps|\/upload|$)/.test(req.url ?? "")
          ) {
            return req.url as string; // serve from Vite instead of proxying
          }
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
  plugins: [
    basicSsl(),
    svgrPlugin(),
    viteTsconfigPaths(),
    tanstackRouter({ target: "react", autoCodeSplitting: true }),
    react({
      babel: {
        plugins: [["babel-plugin-react-compiler"]],
      },
    }),
  ],
});
