/**
 * Menu mobile recolhível — acessibilidade e comportamento.
 */
import { describe, it, expect } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import App from '../App';

function renderApp(route = '/') {
  window.history.pushState({}, '', route);
  return render(<App />);
}

describe('menu mobile', () => {
  it('botão de abertura informa estado via aria-expanded e controla a lista', () => {
    renderApp();
    const toggle = screen.getByRole('button', { name: /menu/i });
    expect(toggle).toHaveAttribute('aria-expanded', 'false');
    expect(toggle).toHaveAttribute('aria-controls', 'menu-principal');
  });

  it('abre e fecha com o botão', () => {
    renderApp();
    const toggle = screen.getByRole('button', { name: /menu/i });
    fireEvent.click(toggle);
    expect(toggle).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getByText('Fechar')).toBeInTheDocument();
    fireEvent.click(toggle);
    expect(toggle).toHaveAttribute('aria-expanded', 'false');
  });

  it('fecha com a tecla Escape e devolve o foco ao botão', () => {
    renderApp();
    const toggle = screen.getByRole('button', { name: /menu/i });
    toggle.focus();
    fireEvent.click(toggle);
    fireEvent.keyDown(document, { key: 'Escape' });
    expect(toggle).toHaveAttribute('aria-expanded', 'false');
    expect(document.activeElement).toBe(toggle);
  });

  it('fecha ao navegar para outra rota', async () => {
    renderApp();
    const toggle = screen.getByRole('button', { name: /menu/i });
    fireEvent.click(toggle);
    expect(toggle).toHaveAttribute('aria-expanded', 'true');
    // O link para /escritores existe no header e no footer; ambos levam à
    // mesma rota. Qualquer um deles deve fechar o menu.
    fireEvent.click(screen.getAllByRole('link', { name: /escritores/i })[0]);
    // O fechamento acontece via efeito de location; o React processa essa
    // atualização em um task posterior ao clique, então aguardamos.
    await waitFor(() =>
      expect(toggle).toHaveAttribute('aria-expanded', 'false')
    );
    expect(window.location.pathname).toBe('/escritores');
  });

  it('exibe os seis destinos de navegação', () => {
    renderApp();
    const expected = [
      /página inicial/i,
      /escritores/i,
      /fotos/i,
      /eventos/i,
      /textos do mês/i,
      /sobre o coletivo/i,
    ];
    for (const pattern of expected) {
      // getAllByRole: alguns destinos aparecem no header e no footer.
      expect(screen.getAllByRole('link', { name: pattern }).length).toBeGreaterThanOrEqual(1);
    }
  });
});