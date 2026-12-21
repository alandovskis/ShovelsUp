import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

// IMP-REQ-011-17: accessibility/UX verification pass via axe-core, at the
// mobile (320px) viewport REQ-011 is centered on. Scoped to
// wcag2a/wcag2aa/wcag21aa rule sets (axe-core's standard "reasonable
// baseline" tags), matching common practice for this kind of regression
// gate rather than every experimental/best-practice rule axe ships.
test.use({ viewport: { width: 320, height: 640 } });

test('search page has no detectable accessibility violations at 320px', async ({ page }) => {
  await page.goto('/projects?q=e2e+harness');
  const results = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21aa'])
    .analyze();
  expect(results.violations, JSON.stringify(results.violations, null, 2)).toEqual([]);
});

test('open filter sheet has no detectable accessibility violations at 320px', async ({ page }) => {
  await page.goto('/projects?q=e2e+harness');
  await page.locator('#filter-sheet-trigger').click();
  await expect(page.locator('#filter-sheet')).toBeVisible();

  const results = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21aa'])
    .analyze();
  expect(results.violations, JSON.stringify(results.violations, null, 2)).toEqual([]);
});

test('project detail page has no detectable accessibility violations at 320px', async ({ page }) => {
  const projectId = process.env.SHOVELSUP_E2E_PROJECT_ID;
  test.skip(!projectId, 'global-setup did not seed a project id');
  await page.goto(`/projects/${projectId}`);

  const results = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21aa'])
    .analyze();
  expect(results.violations, JSON.stringify(results.violations, null, 2)).toEqual([]);
});
