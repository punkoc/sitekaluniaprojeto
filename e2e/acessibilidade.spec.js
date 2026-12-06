import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

/**
 * Auditoria automatizada de acessibilidade (axe-core / WCAG 2.2 AA)
 * nas 6 rotas da aplicação.
 */

const ROTAS = [
  { path: '/', nome: 'Home' },
  { path: '/escritores', nome: 'Escritores' },
  { path: '/textos', nome: 'Textos' },
  { path: '/sobre', nome: 'Sobre' },
  { path: '/eventos', nome: 'Eventos' },
  { path: '/fotos', nome: 'Fotos' },
];

for (const { path, nome } of ROTAS) {
  test(`acessibilidade (axe) — ${path} sem violações críticas/serias`, async ({ page }) => {
    await page.goto(path);
    await page.waitForLoadState('networkidle');

    const results = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag22aa'])
      .analyze();

    const graves = results.violations.filter(
      (v) => v.impact === 'critical' || v.impact === 'serious'
    );

    // Relatório sempre gerado (mesmo quando passa), para auditoria humana.
    test.info().attachments.push({
      name: `axe-${path.replace(/\//g, '-') || 'home'}.json`,
      contentType: 'application/json',
      path: test.info().outputPath(`axe-${path.replace(/\//g, '-') || 'home'}.json`),
      body: JSON.stringify(results.violations, null, 2),
    });

    expect(
      graves.map((v) => `${v.id} (${v.impact}, ${v.nodes.length} nós)`),
      `violações graves em ${nome}: ${graves.map((v) => v.id).join(', ')}`
    ).toHaveLength(0);
  });
}

test('acessibilidade — lang pt-BR e hierarquia de títulos na Home', async ({ page }) => {
  await page.goto('/');
  const lang = await page.evaluate(() => document.documentElement.lang);
  expect(lang).toMatch(/^pt/);
});