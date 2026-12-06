/**
 * Integridade dos dados literários do Coletivo Kalúnia.
 *
 * Estes testes protegem contra perda de conteúdo: se um arquivo de
 * referência for removido/renomeado sem atualização dos dados, ou se
 * registros forem apagados, os testes falham.
 */
import { describe, it, expect } from 'vitest';
import { existsSync } from 'node:fs';
import { resolve } from 'node:path';
import writers from '../data/writers.json';
import { monthlyTexts } from '../data/monthlyTexts.js';

const PUBLIC = resolve(process.cwd(), 'public');

// Caso conhecido desde o commit base 06590f1 (pré-modernização):
// `3_mes/1.jpg` nunca existiu no repositório original. Mantido aqui como
// allowlist explícita para que QUALQUER nova referência quebrada falhe no
// teste. Se o arquivo for reposto, remover da allowlist.
const KNOWN_MISSING_IMAGE_REFS = new Set(['3_mes/1.jpg']);

describe('writers.json', () => {
  it('contém os 12 escritores/as do coletivo', () => {
    expect(Array.isArray(writers)).toBe(true);
    expect(writers).toHaveLength(12);
  });

  it('cada escritor tem name, image e bio não vazios', () => {
    for (const w of writers) {
      expect(typeof w.name).toBe('string');
      expect(w.name.trim().length).toBeGreaterThan(0);
      expect(typeof w.image).toBe('string');
      expect(w.image.startsWith('/')).toBe(true);
      expect(typeof w.bio).toBe('string');
      expect(w.bio.trim().length).toBeGreaterThan(0);
    }
  });

  it('todas as imagens referenciadas existem em public/', () => {
    for (const w of writers) {
      // image vem como "/images/writerN.jpg"
      const filePath = resolve(PUBLIC, `.${w.image}`);
      expect(
        existsSync(filePath),
        `Imagem ausente: public${w.image} (escritor ${w.name})`
      ).toBe(true);
    }
  });
});

describe('monthlyTexts.js', () => {
  it('contém os meses de textos com id, name, folder e images', () => {
    expect(Array.isArray(monthlyTexts)).toBe(true);
    expect(monthlyTexts.length).toBeGreaterThan(0);
    for (const m of monthlyTexts) {
      expect(typeof m.id).toBe('number');
      expect(typeof m.name).toBe('string');
      expect(typeof m.folder).toBe('string');
      expect(Array.isArray(m.images)).toBe(true);
      expect(m.images.length).toBeGreaterThan(0);
    }
  });

  it('todas as imagens referenciadas existem, exceto as da allowlist conhecida', () => {
    const missing = [];
    for (const m of monthlyTexts) {
      for (const img of m.images) {
        const rel = `${m.folder}/${img}`;
        if (KNOWN_MISSING_IMAGE_REFS.has(rel)) continue;
        if (!existsSync(resolve(PUBLIC, 'images/textos', rel))) {
          missing.push(rel);
        }
      }
    }
    expect(missing).toEqual([]);
  });
});