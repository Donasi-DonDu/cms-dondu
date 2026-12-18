import { defineConfig, loadEnv, type Plugin } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { fileURLToPath, URL } from "node:url";

/**
 * Content-Security-Policy dipasang hanya saat build produksi — di dev Vite
 * menyuntik skrip inline (preamble React Refresh) yang akan diblokir oleh
 * `script-src 'self'`. Origin API dibaca dari `VITE_API_BASE_URL` env build
 * agar `connect-src` selalu cocok dengan backend yang sedang aktif (termasuk
 * saat developer memakai tunnel ngrok).
 */
function contentSecurityPolicy(mode: string): Plugin {
  const env = loadEnv(mode, process.cwd(), "VITE_");
  let apiOrigin = "";
  try {
    apiOrigin = new URL(env.VITE_API_BASE_URL).origin;
  } catch {
    // Env tidak terisi / bukan URL valid: `connect-src` cukup 'self'.
    apiOrigin = "";
  }

  const csp = [
    "default-src 'self'",
    "base-uri 'self'",
    "object-src 'none'",
    "script-src 'self'",
    // 'unsafe-inline' dibutuhkan atribut style React; Google Fonts diimpor CSS.
    "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
    "font-src 'self' data: https://fonts.gstatic.com",
    "img-src 'self' data: https:",
    `connect-src 'self'${apiOrigin ? ` ${apiOrigin}` : ""}`,
    "form-action 'self'",
    "frame-src 'none'",
    "media-src 'self'",
    "worker-src 'self'",
    "manifest-src 'self'",
  ].join("; ");

  return {
    name: "dondu:content-security-policy",
    transformIndexHtml(html, ctx) {
      // Hanya build produksi. Di dev (npm run dev), Vite menyuntik skrip inline
      // yang justru jadi korban pertama: preamble React Refresh dari
      // @vitejs/plugin-react + klien HMR. Kalau diblokir `script-src 'self'`,
      // React gagal inisialisasi (blank screen) dan HMR mati.
      if (ctx.server) return html;
      if (html.includes("Content-Security-Policy")) return html;
      // Disisipkan tepat setelah <head> agar berlaku sejak resource pertama
      // dimuat (tag hasil inject Vite justru diletakkan di akhir <head>).
      return html.replace(
        "<head>",
        `<head>\n    <meta http-equiv="Content-Security-Policy" content="${csp}" />`,
      );
    },
  };
}

export default defineConfig(({ mode }) => ({
  plugins: [react(), tailwindcss(), contentSecurityPolicy(mode)],
  resolve: {
    alias: {
      "@": fileURLToPath(new URL("./src", import.meta.url)),
    },
  },
}));
