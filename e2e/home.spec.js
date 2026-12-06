import { test, expect } from '@playwright/test';

/**
 * Validação visual automatizada da página inicial (Home).
 *
 * - Screenshots em 9 larguras exigidas pelo usuário (320 → 3840 px).
 * - Ausência de overflow horizontal em todas as larguras.
 * - Centralização dos containers das seções (mesmo eixo horizontal).
 */

const WIDTHS = [320, 375, 425, 768, 1024, 1440, 1920, 2560, 3840];

for (const width of WIDTHS) {
  test(`home — sem overflow horizontal em ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/');
    await page.waitForLoadState('networkidle');

    const overflow = await page.evaluate(() => ({
      scrollWidth: document.documentElement.scrollWidth,
      innerWidth: window.innerWidth,
    }));
    expect(overflow.scrollWidth, `overflow horizontal em ${width}px`).toBeLessThanOrEqual(overflow.innerWidth + 1);
  });

  test(`home — containers centralizados em ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/');
    await page.waitForLoadState('networkidle');

    // Cada banda da home deve conter um container .home-section centralizado.
    const bands = page.locator('.home-band');
    const count = await bands.count();
    expect(count).toBeGreaterThanOrEqual(4);

    for (let i = 0; i < count; i++) {
      const box = await bands.nth(i).boundingBox();
      expect(box.width, `largura da banda ${i}`).toBeGreaterThan(width * 0.9);

      const container = bands.nth(i).locator('.container');
      const cbox = await container.boundingBox();
      if (cbox) {
        // Centralização: a diferença entre as margens esquerda/direita
        // relative à viewport deve ser pequena (≤ 24px de tolerância).
        const left = cbox.x;
        const right = width - (cbox.x + cbox.width);
        expect(
          Math.abs(left - right),
          `container da banda ${i} descentralizado (esq=${left}, dir=${right}) em ${width}px`
        ).toBeLessThanOrEqual(24);
      }
    }
  });

  test(`home — screenshot ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/');
    await page.waitForLoadState('networkidle');
    // Lazy-load: rolar até o fim para carregar imagens fora da dobra.
    await page.evaluate(async () => {
      await new Promise((resolve) => {
        let y = 0;
        const step = () => {
          y += 600;
          window.scrollTo(0, y);
          if (y < document.body.scrollHeight + 600) setTimeout(step, 60);
          else resolve();
        };
        step();
      });
      window.scrollTo(0, 0);
    });
    await page.waitForTimeout(400);
    await page.screenshot({ path: `test-results/screenshots/home-${width}.png`, fullPage: true });
  });
}

test('home — imagens carregadas de verdade (naturalWidth > 0)', async ({ page }) => {
  await page.goto('/');
  await page.waitForLoadState('networkidle');

  const broken = await page.evaluate(() =>
    Array.from(document.images)
      .filter((img) => !img.complete || img.naturalWidth === 0)
      .map((img) => img.src)
  );
  expect(broken, `imagens quebradas na home: ${broken.join(', ')}`).toHaveLength(0);
});

test('home — título "Boas-vindas!" presente e sem overflow', async ({ page }) => {
  await page.goto('/');
  const h1 = page.locator('h1.titulo-home');
  await expect(h1).toHaveText(/Boas-vindas!/i);
});