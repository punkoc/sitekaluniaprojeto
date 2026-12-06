/**
 * Carousel (Embla 8) — renderização e indicador de posição.
 *
 * Limitação conhecida: o motor de scroll do Embla não executa medições de
 * layout no jsdom (sem geometria real), então aqui validamos apenas a
 * renderização, o contador "N de M" e a presença dos controles. O scroll
 * real é coberto pela validação manual/funcional (ver PROGRESS.md).
 */
import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import EventosPage from '../components/EventosPage';

describe('Carousel em EventosPage', () => {
  it('renderiza carrossel com contador de posição "1 de N"', () => {
    render(
      <MemoryRouter initialEntries={['/eventos']}>
        <EventosPage />
      </MemoryRouter>
    );
    const counter = document.querySelector('.kalunia-counter');
    expect(counter).not.toBeNull();
    expect(counter.textContent?.trim()).toMatch(/^1 de [2-9]\d*$/);
    expect(counter).toHaveAttribute('aria-live', 'polite');
  });

  it('exibe setas de navegação rotuladas', () => {
    render(
      <MemoryRouter initialEntries={['/eventos']}>
        <EventosPage />
      </MemoryRouter>
    );
    expect(screen.getByLabelText('Slide anterior')).toBeInTheDocument();
    expect(screen.getByLabelText('Próximo slide')).toBeInTheDocument();
  });
});