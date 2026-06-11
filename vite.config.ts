import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

const base = process.env.VITE_BASE ?? "/score-betting/";

export default defineConfig({
  base,
  plugins: [react()],
  server: { port: 5290 },
});
