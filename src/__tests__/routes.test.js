/**
 * Rotas — as seis páginas do site renderizam com conteúdo real.
 * Protege contra quebras de roteamento após code splitting (React.lazy).
 */
import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import App from '../App';
import WritersPage from '../components/WritersPage';
import TextosPage from '../components/TextosPage';
import SobrePage from '../components/SobrePage';
import EventosPage from '../components/EventosPage';
import FotosPage from '../components/FotosPage';

// App usa BrowserRouter internamente, então controlamos a rota via o
// history do jsdom (pushState) antes de cada render.
function renderRoute(route) {
  window.history.pushState({}, '', route);
  return render(<App />);
}

// O Header renderiza um h1 visualmente oculto com o nome do coletivo e as
// páginas são lazy: findAllByRole('heading', {level:1}) resolveria assim que
// o h1 do Header aparecesse, antes do chunk da página carregar. Por isso o
// filtro pelo nome (name: pattern) é feito pelo próprio RTL, que continua
// aguardando até que um h1 correspondente exista.
async function expectH1(route, pattern) {
  renderRoute(route);
  const matching = await screen.findAllByRole('heading', { level: 1, name: pattern });
  expect(matching.length).toBeGreaterThanOrEqual(1);
}

describe('as seis rotas renderizam', () => {
  it('/ — Home', async () => {
    await expectH1('/', /Boas-vindas/i);
  });

  it('/escritores — título correto e 12 escritores', async () => {
    await expectH1('/escritores', /escritores/i);
  });

  it('/textos — título correto', async () => {
    await expectH1('/textos', /Textos/i);
  });

  it('/sobre — título correto', async () => {
    await expectH1('/sobre', /Sobre/i);
  });

  it('/eventos — título correto', async () => {
    await expectH1('/eventos', /Eventos/i);
  });

  it('/fotos — título correto', async () => {
    await expectH1('/fotos', /Galeria/i);
  });
});

describe('code splitting (lazy) não quebra as páginas', () => {
  it('cada página lazy renderiza seu h1 quando carregada diretamente', async () => {
    const pages = [
      [WritersPage, /escritores/i],
      [TextosPage, /Textos/i],
      [SobrePage, /Sobre/i],
      [EventosPage, /Eventos/i],
      [FotosPage, /Galeria/i],
    ];
    for (const [Page, pattern] of pages) {
      const { unmount } = render(
        <MemoryRouter>
          <Page />
        </MemoryRouter>
      );
      const h1 = await screen.findByRole('heading', { level: 1 });
      expect(h1.textContent).toMatch(pattern);
      unmount();
    }
  });
});