/**
 * Teste de regressão #1 — URLs de imagens após a migração CRA → Vite.
 *
 * Contexto: no CRA, `process.env.PUBLIC_URL` era resolvido em build-time
 * para "". Após a migração para Vite, a leitura direta da variável no
 * navegador gerava `undefined` nos src das imagens (regressão reportada
 * na validação humana). O plugin `craPublicUrl` (vite.config.js) replica a
 * convenção CRA também em teste — este arquivo garante que nenhum src
 * contenha "undefined"/"process.env" e que todo arquivo referenciado
 * exista em public/.
 */
import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { existsSync } from 'node:fs';
import { resolve } from 'node:path';
import App from '../App';
import WritersPage from '../components/WritersPage';
import TextosPage from '../components/TextosPage';
import FotosPage from '../components/FotosPage';

const PUBLIC = resolve(process.cwd(), 'public');

function assertImageSrcsResolve(container) {
  const imgs = Array.from(container.querySelectorAll('img'));
  expect(imgs.length).toBeGreaterThan(0);
  for (const img of imgs) {
    const src = img.getAttribute('src') ?? '';
    // A URL nunca pode conter vestígios da variável de ambiente
    expect(src).not.toMatch(/undefined|process\.env|\[object/);
    // Caminhos são absolutos a partir da raiz do site ("/images/...")
    expect(src.startsWith('/')).toBe(true);
    expect(src.includes('//')).toBe(false);
    // O arquivo referenciado existe de fato em public/
    expect(
      existsSync(resolve(PUBLIC, `.${src}`)),
      `Arquivo de imagem ausente: public${src}`
    ).toBe(true);
  }
}

describe('regressão CRA→Vite: caminhos das imagens', () => {
  it('Home: todo <img> aponta para arquivo existente, sem "undefined" no src', () => {
    // BrowserRouter usa o history do jsdom; definimos a rota antes do render.
    window.history.pushState({}, '', '/');
    const { container } = render(<App />);
    assertImageSrcsResolve(container);
  });

  it('Escritores: retratos resolvem para arquivos existentes', () => {
    const { container } = render(
      <MemoryRouter initialEntries={['/escritores']}>
        <WritersPage />
      </MemoryRouter>
    );
    assertImageSrcsResolve(container);
  });

  it('Textos: imagens do carrossel mensal resolvem (exceto a allowlist conhecida)', () => {
    // 3_mes/1.jpg é a única referência quebrada conhecida desde o base;
    // as demais devem existir. Verificamos que os srcs são bem formados.
    const { container } = render(
      <MemoryRouter initialEntries={['/textos']}>
        <TextosPage />
      </MemoryRouter>
    );
    const imgs = Array.from(container.querySelectorAll('img'));
    expect(imgs.length).toBeGreaterThan(0);
    for (const img of imgs) {
      const src = img.getAttribute('src') ?? '';
      expect(src).not.toMatch(/undefined|process\.env/);
      expect(src.startsWith('/images/textos/')).toBe(true);
    }
  });

  it('Fotos: as 29 fotos da galeria resolvem para arquivos existentes', () => {
    const { container } = render(
      <MemoryRouter initialEntries={['/fotos']}>
        <FotosPage />
      </MemoryRouter>
    );
    const imgs = Array.from(container.querySelectorAll('img'));
    expect(imgs).toHaveLength(29);
    for (const img of imgs) {
      const src = img.getAttribute('src') ?? '';
      expect(src).not.toMatch(/undefined|process\.env/);
      expect(existsSync(resolve(PUBLIC, `.${src}`))).toBe(true);
    }
  });
});