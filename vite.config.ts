import { defineConfig } from "vite";
import react from "@vitejs/plugin-react-swc";

export default defineConfig({
  base: "/Easonlin122/",
  plugins: [react()],
  build: {
    cssMinify: false,
    minify: false,
  },
});
