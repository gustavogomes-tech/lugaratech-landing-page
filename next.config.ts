import type { NextConfig } from "next";

/**
 * Site 100% estático: `next build` gera a pasta `out/` com HTML, CSS e JS
 * prontos para qualquer servidor de arquivos (nginx, CDN, Cloudflare Pages...).
 * Não há servidor Node, banco ou API aqui: o app (login, cadastro, painel)
 * fica em outro domínio. Ver src/lib/site.ts.
 */
const nextConfig: NextConfig = {
  output: "export",
  trailingSlash: true,
  images: { unoptimized: true },
};

export default nextConfig;
