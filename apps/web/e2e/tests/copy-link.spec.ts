import { test, expect } from '@playwright/test';

// TC-013-3 (IMP-REQ-013-13): clicking the "Copy link" button (IMP-013-08
// markup + IMP-013-09 clipboard JS) writes the project's canonical URL to
// the clipboard and shows non-color-only UI feedback. Requires a real
// browser to exercise `navigator.clipboard` — the exact gap
// `tests/shareable_url.rs`'s `tc_013_3_...` documents (and leaves
// `#[ignore]`d, since it's a pure HTTP integration test with no browser).
// This is that test's real implementation, using the same headless-browser
// harness REQ-011 built (Playwright, not fantoccini — see
// `playwright.config.ts`'s doc comment for why).
//
// Clipboard read/write requires explicit permission grants in Chromium;
// `page.context().grantPermissions` (documented on Playwright's
// `BrowserContext` API) is the standard way to pre-authorize both
// `clipboard-read` and `clipboard-write` for this origin before the test
// interacts with the page, so the click handler's `navigator.clipboard.
// writeText` call succeeds exactly as it would for a real user who has
// granted the permission (or on a browser that doesn't prompt at all).
test('clicking Copy link writes the canonical URL to the clipboard and shows feedback', async ({
  page,
  context,
  baseURL,
}) => {
  const projectId = process.env.SHOVELSUP_E2E_PROJECT_ID;
  test.skip(!projectId, 'global-setup did not seed a project id');

  await context.grantPermissions(['clipboard-read', 'clipboard-write'], {
    origin: baseURL,
  });

  await page.goto(`/projects/${projectId}`);

  const copyButton = page.locator('#copy-link-button');
  await expect(copyButton).toBeVisible();
  await expect(copyButton).toHaveText('Copy link');

  await copyButton.click();

  const clipboardText = await page.evaluate(() => navigator.clipboard.readText());
  expect(clipboardText).toContain(`/projects/${projectId}`);
  expect(clipboardText.startsWith('https://')).toBe(true);

  // Non-color-only feedback (IMP-REQ-013-14): the `role="status"` beside the
  // button says so in words for a few seconds. As in the design system's copy
  // button, the button's own words never change.
  const feedback = page.locator('#copy-link-feedback');
  await expect(feedback).toHaveText('Copied!');
  await expect(copyButton).toHaveText('Copy link');
  await expect(feedback).toBeEmpty({ timeout: 6000 });
});

test('French locale renders French Copy link label and feedback', async ({
  page,
  context,
  baseURL,
}) => {
  const projectId = process.env.SHOVELSUP_E2E_PROJECT_ID;
  test.skip(!projectId, 'global-setup did not seed a project id');

  await context.grantPermissions(['clipboard-read', 'clipboard-write'], {
    origin: baseURL,
  });

  await page.goto(`/projects/${projectId}?lang=fr`);

  const copyButton = page.locator('#copy-link-button');
  await expect(copyButton).toHaveText('Copier le lien');

  await copyButton.click();

  const feedback = page.locator('#copy-link-feedback');
  await expect(feedback).toHaveText('Lien copié !');
  await expect(copyButton).toHaveText('Copier le lien');
});

test('a copy that fails says what to do instead', async ({ page }) => {
  const projectId = process.env.SHOVELSUP_E2E_PROJECT_ID;
  test.skip(!projectId, 'global-setup did not seed a project id');

  await page.addInitScript(() => {
    navigator.clipboard.writeText = () => Promise.reject(new Error('refused'));
    document.execCommand = () => false;
  });
  await page.goto(`/projects/${projectId}?lang=en`);
  await page.locator('#copy-link-button').click();
  await expect(page.locator('#copy-link-feedback')).toHaveText(/^Couldn’t copy\./);
});
