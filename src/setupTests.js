// Setup do Vitest (Etapa 10 — testes automatizados).
// jest-dom fornece os matchers de DOM (toBeInTheDocument, toHaveAttribute, …).
import '@testing-library/jest-dom/vitest';
import { afterEach } from 'vitest';
import { cleanup } from '@testing-library/react';

// React 19 exige este flag para o ambiente de teste (act).
globalThis.IS_REACT_ACT_ENVIRONMENT = true;

// Convenção CRA preservada: em produção/build o plugin `craPublicUrl` do
// vite.config.js substitui o literal process.env.PUBLIC_URL por "". Definimos
// a variável aqui para que eventuais leituras diretas em tempo de teste
// produzam exatamente os mesmos caminhos do build.
// Nota: usamos notação de colchetes de propósito — a forma com ponto seria
// substituída pelo próprio plugin (transform) e geraria código inválido.
process.env['PUBLIC_URL'] = process.env['PUBLIC_URL'] ?? '';

// O Embla Carousel 8 consulta window.matchMedia ao montar (media queries de
// opções). O jsdom não implementa matchMedia, o que derruba o render das
// páginas com carrossel (Textos, Eventos). Mock mínimo e estável:
// toda consulta retorna "não corresponde" e o objeto segue a interface
// básica de MediaQueryList (addEventListener/removeEventListener).
if (typeof window.matchMedia !== 'function') {
  window.matchMedia = (query) => ({
    matches: false,
    media: query,
    onchange: null,
    addListener: () => {},
    removeListener: () => {},
    addEventListener: () => {},
    removeEventListener: () => {},
    dispatchEvent: () => false,
  });
}

// Embla/ResizeObserver também podem ser observados em navegadores reais;
// o jsdom não implementa. Mock no-op para evitar ReferenceError.
// (Carrosséis Embla usam ResizeObserver; lazy-loading de imagens pode
// usar IntersectionObserver.)
if (typeof globalThis.ResizeObserver !== 'function') {
  globalThis.ResizeObserver = class {
    observe() {}
    unobserve() {}
    disconnect() {}
  };
}

if (typeof globalThis.IntersectionObserver !== 'function') {
  globalThis.IntersectionObserver = class {
    constructor() {}
    observe() {}
    unobserve() {}
    disconnect() {}
    takeRecords() { return []; }
  };
}

afterEach(() => {
  cleanup();
});