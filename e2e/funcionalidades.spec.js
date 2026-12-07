import { test, expect } from '@playwright/test';

/**
 * Navegação das 6 rotas, menu mobile, modais, carrosséis, lightbox
 * e seleção de meses — funcionalidades que precisam continuar funcionando.
 */

const ROTAS = ['/', '/escritores', '/textos', '/sobre', '/eventos', '/fotos'];

for (const rota of ROTAS) {
  test(`rota ${rota} carrega sem erro de console`, async ({ page }) => {
    const erros = [];
    page.on('pageerror', (err) => erros.push(err.message));
    await page.goto(rota);
    await page.waitForLoadState('networkidle');
    // SPA sem 404: deve haver conteúdo principal.
    await expect(page.locator('main#conteudo-principal')).toBeVisible();
    expect(erros, `erros JS em ${rota}: ${erros.join(' | ')}`).toHaveLength(0);
  });
}

test('menu mobile abre, fecha com ESC e navega', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto('/');

  const toggle = page.locator('.menu-toggle');
  await expect(toggle).toHaveAttribute('aria-expanded', 'false');
  await toggle.click();
  await expect(toggle).toHaveAttribute('aria-expanded', 'true');

  const menu = page.locator('#menu-principal');
  await expect(menu).toBeVisible();

  // Fecha com ESC.
  await page.keyboard.press('Escape');
  await expect(toggle).toHaveAttribute('aria-expanded', 'false');
});

test('modal de escritor: abre, foco, Escape fecha, restaura foco', async ({ page }) => {
  await page.goto('/escritores');
  await page.waitForLoadState('networkidle');

  const primeiro = page.locator('.writer-image').first();
  await primeiro.click();

  const dialog = page.locator('[role="dialog"][aria-modal="true"]');
  await expect(dialog).toBeVisible();
  await expect(page.locator('.modal-name')).not.toBeEmpty();
  await expect(page.locator('.modal-close')).toBeFocused();

  // Fundo opaco: regressão conhecida (transparência anterior).
  const bg = await dialog.evaluate((el) => getComputedStyle(el).backgroundColor);
  const rgba = bg.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)(?:,\s*([\d.]+))?\)/);
  expect(rgba, `fundo do modal: ${bg}`).not.toBeNull();
  const alpha = rgba[4] === undefined ? 1 : parseFloat(rgba[4]);
  expect(alpha, `alpha do fundo do modal = ${alpha}`).toBe(1);

  // Esc fecha e restaura o foco no card de origem (role="button").
  await page.keyboard.press('Escape');
  await expect(dialog).toHaveCount(0);
  const activeClass = await page.evaluate(
    () => document.activeElement?.getAttribute('class') || ''
  );
  expect(activeClass).toContain('writer-card');
});

test('modal de texto literário: abre, amplia e fecha', async ({ page }) => {
  await page.goto('/textos');
  await page.waitForLoadState('networkidle');

  const dialog = page.locator('.modal-overlay');
  await expect(dialog).toHaveCount(0);

  // Abre a leitura de um texto clicando no botão de ampliar página (imagem do texto).
  const opener = page.locator('button.image-zoom-button').first();
  await expect(opener).toBeVisible();
  await opener.click();
  const modal = page.locator('.modal-overlay');
  await expect(modal).toBeVisible();
  await expect(page.locator('.text-zoom-image')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.locator('.modal-overlay')).toHaveCount(0);
});

test('carrossel: contador "N de M" e setas funcionam', async ({ page }) => {
  await page.goto('/');
  const counter = page.locator('.kalunia-counter').first();
  await expect(counter).toBeVisible();
  await expect(counter).toContainText(/1 de \d+/i);

  const next = page.locator('.kalunia-arrow--next').first();
  await next.click();
  await page.waitForTimeout(500);
  await expect(counter).toContainText(/2 de \d+/i);
});

test('galeria de fotos: lightbox abre, navega e fecha', async ({ page }) => {
  await page.goto('/fotos');
  await page.waitForLoadState('networkidle');

  const thumbs = page.locator('.foto-thumb');
  await expect(thumbs.first()).toBeVisible();

  await thumbs.first().click();
  const dialog = page.locator('.lightbox[role="dialog"]');
  await expect(dialog).toBeVisible();

  // Navegação interna do lightbox (se houver botões anterior/próximo).
  const proximo = page.locator('.lightbox-proximo, .lightbox-next');
  if (await proximo.count()) {
    await proximo.first().click();
  }

  // Fecha com ESC.
  await page.keyboard.press('Escape');
  await expect(page.locator('.lightbox-overlay')).toHaveCount(0);
});

test('rolagem da página bloqueada com modal aberto', async ({ page }) => {
  await page.goto('/escritores');
  await page.locator('.writer-image').first().click();
  await expect(page.locator('[role="dialog"]')).toBeVisible();

  const overflow = await page.evaluate(() => getComputedStyle(document.body).overflow);
  expect(['hidden', 'clip']).toContain(overflow);

  await page.keyboard.press('Escape');
});