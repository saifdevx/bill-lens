import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";
import { VitePWA } from "vite-plugin-pwa";

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    // Installable app with an offline shell. Reasons in docs/decisions.md (Checkpoint 3A).
    VitePWA({
      // A new version waits until the person taps Update (src/lib/pwa.ts), so a page is never
      // left asking for files that the new version deleted
      registerType: "prompt",
      injectRegister: false,
      // The glob below already picks up the icons
      includeManifestIcons: false,
      manifest: {
        id: "/",
        name: "Bill Lens",
        short_name: "Bill Lens",
        description: "See where your electricity bill money went, in simple English or Urdu.",
        lang: "en",
        start_url: "/",
        scope: "/",
        display: "standalone",
        orientation: "portrait",
        background_color: "#FAF8F3",
        theme_color: "#FAF8F3",
        categories: ["utilities", "finance"],
        icons: [
          { src: "/pwa-192x192.png", sizes: "192x192", type: "image/png", purpose: "any" },
          { src: "/pwa-512x512.png", sizes: "512x512", type: "image/png", purpose: "any" },
          { src: "/maskable-512x512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
        ],
      },
      workbox: {
        // The app shell, the sample bill and the icons. The bill analysis is never cached:
        // it is a POST to /api/analyze, which no route below matches.
        globPatterns: ["**/*.{js,css,html,svg,png}"],
        navigateFallback: "index.html",
        navigateFallbackDenylist: [/^\/api\//],
        cleanupOutdatedCaches: true,
        runtimeCaching: [
          {
            // Font styles can change, so show the saved copy and refresh it in the background
            urlPattern: ({ url }) => url.origin === "https://fonts.googleapis.com",
            handler: "StaleWhileRevalidate",
            options: { cacheName: "google-fonts-css" },
          },
          {
            // Font files never change at a given address
            urlPattern: ({ url }) => url.origin === "https://fonts.gstatic.com",
            handler: "CacheFirst",
            options: {
              cacheName: "google-fonts-files",
              expiration: { maxEntries: 30, maxAgeSeconds: 60 * 60 * 24 * 365 },
              cacheableResponse: { statuses: [0, 200] },
            },
          },
        ],
      },
    }),
  ],
  build: {
    rolldownOptions: {
      output: {
        // React changes far less often than the app, so browsers can keep it cached
        codeSplitting: {
          groups: [{ name: "react", test: /node_modules[\\/](react|react-dom|scheduler)[\\/]/ }],
        },
      },
    },
  },
});
