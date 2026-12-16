import { defineConfig } from "astro/config";
import mdx from "@astrojs/mdx";
import sitemap from "@astrojs/sitemap";
import { optimizeAssets } from "./scripts/prepare-assets.mjs";

export default defineConfig({
  site: "https://moonweave-ai.github.io",
  output: "static",
  prefetch: { defaultStrategy: "hover", prefetchAll: false },
  devToolbar: { enabled: false },
  vite: {
    build: {
      rollupOptions: {
        output: {
          manualChunks(id) {
            // Keep the rendering engine cacheable between scene revisions.
            if (id.endsWith("/three/build/three.core.js")) return "three-core";
            if (id.endsWith("/three/build/three.module.js")) return "three-renderer";
          }
        }
      }
    }
  },
  integrations: [
    optimizeAssets(),
    mdx(),
    sitemap({
      filter: (url) =>
        !/^\/(zh|ja|en)\/(project|projects\/cantilune|architecture|roadmap)\/|\/(?:kaguya\/architecture|governance)\/[^/]+\//.test(
          new URL(url).pathname
        )
    })
  ],
  i18n: {
    locales: ["en", "zh", "ja"],
    defaultLocale: "en",
    routing: {
      prefixDefaultLocale: true,
      redirectToDefaultLocale: false
    }
  }
});
