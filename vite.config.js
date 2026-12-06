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

export default defineConfig({
  plugins: [craPublicUrl(), jsxInJs(), react()],
  server: {
    port: 3000,
    open: false,
  },
  build: {
    outDir: 'dist',
    sourcemap: false,
  },
});