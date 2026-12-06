// Auditoria avulsa (fora da suíte) para diagnosticar violações do axe.
// Uso: node scripts/axe-audit.mjs
import { chromium } from 'playwright';
import AxeBuilder from '@axe-core/playwright';

const ROTAS = ['/', '/escritores', '/textos', '/sobre', '/eventos', '/fotos'];

const browser = await chromium.launch();
const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
const page = await context.newPage();

for (const rota of ROTAS) {
  await page.goto('http://localhost:4173' + rota);
  await page.waitForLoadState('networkidle');
  const results = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag22aa'])
    .analyze();
  console.log(`\n=== ${rota} ===`);
  for (const v of results.violations) {
    console.log(`[${v.impact}] ${v.id} — ${v.nodes.length} nó(s)`);
    for (const n of v.nodes.slice(0, 5)) {
      console.log('   ', n.html.slice(0, 160).replace(/\n/g, ' '));
      console.log('    ->', n.any.map((c) => c.message).join(' | ').slice(0, 200));
    }
  }
  if (!results.violations.length) console.log('  sem violações');
}

await browser.close();