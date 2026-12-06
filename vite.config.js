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
// `define` mantém o código-fonte inalterado: as 10 ocorrências de
// process.env.PUBLIC_URL em src/ são resolvidas em build-time para "/".
export default defineConfig({
  plugins: [jsxInJs(), react()],
  define: {
    'process.env.PUBLIC_URL': JSON.stringify('/'),
  },
  server: {
    port: 3000,
    open: false,
  },
  build: {
    outDir: 'dist',
    sourcemap: false,
  },
});