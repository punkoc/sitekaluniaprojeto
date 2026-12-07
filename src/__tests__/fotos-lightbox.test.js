/**
 * Galeria de Fotos — grid, lightbox acessível e navegação.
 */
import { describe, it, expect } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import FotosPage from '../components/FotosPage';

const TOTAL = 29;

function renderPage() {
  return render(
    <MemoryRouter initialEntries={['/fotos']}>
      <FotosPage />
    </MemoryRouter>
  );
}

describe('galeria de fotos', () => {
  it(`exibe ${TOTAL} miniaturas com rótulos "Ampliar foto N de ${TOTAL}"`, () => {
    renderPage();
    const thumbs = screen.getAllByRole('button', { name: /^Ampliar foto \d+/ });
    expect(thumbs).toHaveLength(TOTAL);
    expect(thumbs[0]).toHaveAttribute('aria-label', `Ampliar foto 1 de ${TOTAL}`);
    expect(thumbs[TOTAL - 1]).toHaveAttribute('aria-label', `Ampliar foto ${TOTAL} de ${TOTAL}`);
  });

  it('abre o lightbox como dialog rotulado "Foto 1 de 29"', () => {
    renderPage();
    fireEvent.click(screen.getByRole('button', { name: `Ampliar foto 1 de ${TOTAL}` }));
    const dialog = screen.getByRole('dialog');
    expect(dialog).toHaveAttribute('aria-modal', 'true');
    expect(dialog).toHaveAccessibleName(`Foto 1 de ${TOTAL}`);
  });

  it('navega entre fotos com os botões anterior/próxima', () => {
    renderPage();
    fireEvent.click(screen.getByRole('button', { name: `Ampliar foto 1 de ${TOTAL}` }));
    const dialog = screen.getByRole('dialog');
    expect(dialog).toHaveAccessibleName(`Foto 1 de ${TOTAL}`);

    fireEvent.click(screen.getByLabelText('Próxima foto'));
    expect(dialog).toHaveAccessibleName(`Foto 2 de ${TOTAL}`);

    fireEvent.click(screen.getByLabelText('Foto anterior'));
    expect(dialog).toHaveAccessibleName(`Foto 1 de ${TOTAL}`);
  });

  it('fecha com Escape e pelo botão "Fechar galeria"', () => {
    renderPage();
    fireEvent.click(screen.getByRole('button', { name: `Ampliar foto 5 de ${TOTAL}` }));
    fireEvent.keyDown(document, { key: 'Escape' });
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(document.body.classList.contains('lightbox-open')).toBe(false);

    fireEvent.click(screen.getByRole('button', { name: `Ampliar foto 5 de ${TOTAL}` }));
    fireEvent.click(screen.getByLabelText('Fechar galeria'));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });
});