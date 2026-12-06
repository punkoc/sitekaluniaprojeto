/**
 * Modal de biografia dos escritores — comportamento + teste de regressão #2.
 *
 * Regressão #2 (validação humana): fundo transparente no modal, texto
 * sobreposto e ilegível. Causa raiz: o token CSS `--color-surface` era
 * referenciado por `.modal-content` mas não estava definido em tokens.css.
 * Correção: token definido + fundo opaco. Os testes abaixo verificam tanto
 * o comportamento do componente quanto a existência da correção raiz.
 */
import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import WritersPage from '../components/WritersPage';
import writers from '../data/writers.json';

function renderPage() {
  return render(
    <MemoryRouter initialEntries={['/escritores']}>
      <WritersPage />
    </MemoryRouter>
  );
}

describe('modal dos escritores — comportamento', () => {
  it('renderiza um card por escritor/as com nome visível', () => {
    renderPage();
    const cards = screen.getAllByRole('button');
    // 12 cards de escritores (o botão de fechar só existe com modal aberto)
    expect(cards.length).toBeGreaterThanOrEqual(writers.length);
    for (const w of writers) {
      expect(screen.getByText(w.name)).toBeInTheDocument();
    }
  });

  it('abre o modal com role=dialog, aria-modal e foco no botão de fechar', async () => {
    renderPage();
    fireEvent.click(screen.getAllByRole('button')[0]);
    const dialog = screen.getByRole('dialog');
    expect(dialog).toHaveAttribute('aria-modal', 'true');
    expect(dialog).toHaveAccessibleName(writers[0].name);
    // Foco inicial vai para o botão de fechar
    await waitFor(() => {
      expect(document.activeElement).toBe(
        screen.getByLabelText('Fechar biografia')
      );
    });
    // Rolagem da página travada enquanto o modal está aberto
    expect(document.body.classList.contains('lightbox-open')).toBe(true);
  });

  it('fecha com a tecla Escape e devolve o foco ao card de origem', () => {
    renderPage();
    const card = screen.getAllByRole('button')[0];
    card.focus();
    fireEvent.click(card);
    expect(screen.getByRole('dialog')).toBeInTheDocument();

    fireEvent.keyDown(document, { key: 'Escape' });

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(document.activeElement).toBe(card);
    expect(document.body.classList.contains('lightbox-open')).toBe(false);
  });

  it('fecha pelo botão de fechar', () => {
    renderPage();
    fireEvent.click(screen.getAllByRole('button')[0]);
    fireEvent.click(screen.getByLabelText('Fechar biografia'));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });
});

describe('regressão #2: fundo do modal (tokens CSS)', () => {
  const tokensCss = readFileSync(
    resolve(process.cwd(), 'src/styles/tokens.css'),
    'utf8'
  );
  const writersCss = readFileSync(
    resolve(process.cwd(), 'src/components/WritersPage.css'),
    'utf8'
  );

  it('o token --color-surface está definido em tokens.css', () => {
    // Causa raiz da regressão: token referenciado mas indefinido →
    // background inválido → modal transparente.
    expect(tokensCss).toMatch(/--color-surface\s*:/);
  });

  it('.modal-content usa fundo opaco (não transparente/inherit)', () => {
    const block = writersCss.match(/\.modal-content\s*\{[^}]*\}/s);
    expect(block).not.toBeNull();
    const rule = block[0];
    expect(rule).toMatch(/background(-color)?\s*:/);
    expect(rule).not.toMatch(/background(-color)?\s*:\s*transparent/);
  });

  it('.modal-overlay possui fundo escuro próprio', () => {
    const block = writersCss.match(/\.modal-overlay\s*\{[^}]*\}/s);
    expect(block).not.toBeNull();
    expect(block[0]).toMatch(/background\s*:\s*rgba?\(/);
  });
});