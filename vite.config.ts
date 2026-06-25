import react from "@vitejs/plugin-react";
import { fileURLToPath, URL } from "node:url";
import { defineConfig } from "vite";

export default defineConfig({
  root: "demo",
  plugins: [react()],
  resolve: {
    alias: {
      "mini-rte": fileURLToPath(new URL("./src/index.ts", import.meta.url))
    }
  },
  server: {
    host: "0.0.0.0"
  }
});
