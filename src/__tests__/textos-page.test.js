/**
 * Página Textos do Mês — seleção de mês, carrossel e lightbox de leitura.
 */
import { describe, it, expect } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import TextosPage from '../components/TextosPage';
import { monthlyTexts } from '../data/monthlyTexts';

function renderPage() {
  return render(
    <MemoryRouter initialEntries={['/textos']}>
      <TextosPage />
    </MemoryRouter>
  );
}

describe('seletor de meses', () => {
  it('exibe um botão por mês disponível', () => {
    renderPage();
    const group = screen.getByRole('group', { name: /selecionar mês/i });
    const buttons = group.querySelectorAll('button');
    expect(buttons).toHaveLength(monthlyTexts.length);
  });

  it('seleciona o primeiro mês por padrão (aria-pressed)', () => {
    renderPage();
    const pressed = screen
      .getByRole('group', { name: /selecionar mês/i })
      .querySelectorAll('button[aria-pressed="true"]');
    expect(pressed).toHaveLength(1);
    expect(pressed[0].textContent).toBe(monthlyTexts[0].name);
  });

  it('troca o mês selecionado ao clicar em outro botão', () => {
    renderPage();
    const group = screen.getByRole('group', { name: /selecionar mês/i });
    const second = group.querySelectorAll('button')[1];
    fireEvent.click(second);
    expect(second).toHaveAttribute('aria-pressed', 'true');
    expect(group.querySelector('button[aria-pressed="true"]')).toBe(second);
  });
});

describe('carrossel de imagens do texto do mês', () => {
  it('exibe contador de posição "N de M"', () => {
    renderPage();
    const counter = document.querySelector('.image-counter');
    expect(counter).not.toBeNull();
    expect(counter.textContent).toMatch(/1 de \d+/);
  });

  it('cada página tem botão de ampliação rotulado', () => {
    renderPage();
    const total = monthlyTexts[0].images.length;
    const first = screen.getByRole('button', {
      name: `Ampliar página 1 de ${total} do texto ${monthlyTexts[0].name}`,
    });
    expect(first).toBeInTheDocument();
  });
});

describe('lightbox de leitura (texto ampliado)', () => {
  it('abre com role=dialog rotulado e fecha com Escape', () => {
    renderPage();
    fireEvent.click(
      screen.getByRole('button', {
        name: new RegExp(`Ampliar página 1 de \\d+ do texto`),
      })
    );
    const dialog = screen.getByRole('dialog');
    expect(dialog).toHaveAttribute('aria-modal', 'true');
    expect(dialog).toHaveAccessibleName(
      new RegExp(`Texto ampliado — ${monthlyTexts[0].name}`)
    );

    fireEvent.keyDown(document, { key: 'Escape' });
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('fecha pelo botão "Fechar texto ampliado"', () => {
    renderPage();
    fireEvent.click(
      screen.getByRole('button', {
        name: new RegExp(`Ampliar página 1 de \\d+ do texto`),
      })
    );
    fireEvent.click(screen.getByLabelText('Fechar texto ampliado'));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });
});