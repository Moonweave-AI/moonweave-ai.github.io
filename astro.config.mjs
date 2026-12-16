import { defineConfig } from "astro/config";
import mdx from "@astrojs/mdx";
import sitemap from "@astrojs/sitemap";
import { optimizeAssets } from "./scripts/prepare-assets.mjs";

export default defineConfig({
  site: "https://moonweave-ai.github.io",
  output: "static",
  // Preserve the spaces between inline elements in multilingual copy.
  compressHTML: true,
  prefetch: { defaultStrategy: "hover", prefetchAll: false },
  devToolbar: { enabled: false },
  vite: {
    // Playwright writes HTML snapshots here while the dev server is running.
    server: { watch: { ignored: ["**/.verification/**"] } },
    environments: {
      client: {
        build: {
          rolldownOptions: {
            output: {
              // Keep the rendering engine cacheable between scene revisions.
              codeSplitting: {
                groups: [
                  { name: "three-core", test: /\/three\/build\/three\.core\.js$/, priority: 2 },
                  { name: "three-renderer", test: /\/three\/build\/three\.module\.js$/, priority: 1 }
                ]
              }
            }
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
