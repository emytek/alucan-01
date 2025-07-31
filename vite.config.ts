import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import svgr from "vite-plugin-svgr";
import { VitePWA } from 'vite-plugin-pwa';

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    svgr({
      svgrOptions: {
        icon: true,
        // This will transform your SVG to a React component
        exportType: "named",
        namedExport: "ReactComponent",
      },
    }),
    VitePWA({
      registerType: 'autoUpdate',
      workbox: {
        cleanupOutdatedCaches: true,
        maximumFileSizeToCacheInBytes: 5 * 1024 * 1024, 
      },
    }),
  ],
  server: {
    port: 5175,
    // // Add the proxy configuration here
    // proxy: {
    //   // All requests starting with '/api' will be proxied
    //   '/api': {
    //     target: 'https://addonapi.wyzeng.com', 
    //     // changeOrigin: true, // Needed for virtual hosted sites
    //     // secure: true, 
    //   },
    // },
  },
  base: '/',
});

