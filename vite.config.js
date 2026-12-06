import { defineConfig, transformWithEsbuild } from 'vite';
import react from '@vitejs/plugin-react';

// Convenção CRA: JSX dentro de arquivos .js. O Vite só habilita o parser
// JSX para .jsx/.tsx, então transformamos os .js de src/ com esbuild (loader jsx).
function jsxInJs() {
  return {
    name: 'jsx-in-js',
    async transform(code, id) {
      const [file] = id.split('?');
      if (!file.endsWith('.js') || file.includes('node_modules')) return null;
      const result = await transformWithEsbuild(code, id, { loader: 'jsx' });
      return { code: result.code, map: null };
    },
  };
}

// Migração CRA -> Vite.
// `define` mantém o código-fonte inalterado: as 10 ocorrências de
// process.env.PUBLIC_URL em src/ são resolvidas em build-time para "/".
// O loader "jsx" para arquivos .js preserva a convenção CRA (JSX em .js).
export default defineConfig({
  plugins: [jsxInJs(), react()],
  define: {
    'process.env.PUBLIC_URL': JSON.stringify('/'),
  },
  optimizeDeps: {
    esbuildOptions: {
      loader: { '.js': 'jsx' },
    },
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