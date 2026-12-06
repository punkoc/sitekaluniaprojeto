import { writeFileSync } from 'node:fs';
import { defineConfig, transformWithOxc } from 'vite';
import react from '@vitejs/plugin-react';

// Convenção CRA: JSX dentro de arquivos .js. O parser do Vite 8 (oxc)
// desabilita JSX para .js por padrão; usamos transformWithOxc com
// lang: 'jsx' para preservar a convenção CRA (substitui o antigo
// transformWithEsbuild, removido no Vite 8/Rolldown).
function jsxInJs() {
  return {
    name: 'jsx-in-js',
    enforce: 'pre',
    async transform(code, id) {
      const [file] = id.split('?');
      if (!file.endsWith('.js') || file.includes('node_modules')) return null;
      const result = await transformWithOxc(code, id, { lang: 'jsx' });
      return { code: result.code, map: result.map };
    },
  };
}

// Migração CRA -> Vite.
// Convenção CRA: `process.env.PUBLIC_URL` é resolvido em build-time para ""
// (string vazia), de modo que `${PUBLIC_URL}/arquivo.jpg` vira
// "/arquivo.jpg". Substituir por "/" geraria "//arquivo.jpg" (URL
// protocolo-relativa -> http://arquivo.jpg) e quebraria as imagens.
// O `define` de config do Vite 8 (Rolldown/oxc) NÃO é aplicado aos módulos
// fonte no modo dev (confirmado empiricamente: o código chega ao navegador
// com `process.env.PUBLIC_URL` literal -> ReferenceError). Substituímos via
// plugin de transform para garantir comportamento idêntico em dev e build.
function craPublicUrl() {
  return {
    name: 'cra-public-url',
    enforce: 'pre',
    transform(code, id) {
      const [file] = id.split('?');
      if (file.includes('node_modules')) return null;
      const needle = 'process.env.PUBLIC_URL';
      if (!code.includes(needle)) return null;
      return { code: code.split(needle).join(JSON.stringify('')) };
    },
  };
}

// Gera dist/sitemap.xml em closeBundle usando a URL real do deploy.
// No Netlify a variável URL é definida automaticamente; localmente pode-se
// definir SITE_URL. Sem URL configurada, o sitemap é ignorado (logado) —
// nunca inventamos um domínio.
const ROUTES = ['', '/escritores', '/textos', '/sobre', '/eventos', '/fotos'];
function emitSitemap() {
  return {
    name: 'emit-sitemap',
    apply: 'build',
    closeBundle() {
      const base = (process.env.SITE_URL || process.env.URL || '').replace(/\/+$/, '');
      if (!base) {
        this.warn('emit-sitemap: SITE_URL/URL não definida — dist/sitemap.xml não gerado.');
        return;
      }
      const xml =
        '<?xml version="1.0" encoding="UTF-8"?>\n' +
        '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
        ROUTES.map(
          (r) =>
            `  <url><loc>${base}${r || '/'}</loc></url>`
        ).join('\n') +
        '\n</urlset>\n';
      writeFileSync('dist/sitemap.xml', xml);
      console.log(`emit-sitemap: dist/sitemap.xml gerado (${ROUTES.length} rotas, base=${base})`);
    },
  };
}

export default defineConfig({
  plugins: [craPublicUrl(), jsxInJs(), react(), emitSitemap()],
  server: {
    port: 3000,
    open: false,
  },
  build: {
    outDir: 'dist',
    sourcemap: false,
  },
  // Etapa 10 — Vitest (config compartilhada com o Vite: os plugins
  // craPublicUrl e jsxInJs também rodam em teste, garantindo que os
  // caminhos de imagem dos testes sejam idênticos aos do build).
  test: {
    environment: 'jsdom',
    setupFiles: './src/setupTests.js',
    css: false,
    // Testes E2E (Playwright) vivem em e2e/ e NÃO pertencem ao Vitest.
    include: ['src/**/*.{test,spec}.{js,jsx}'],
  },
});