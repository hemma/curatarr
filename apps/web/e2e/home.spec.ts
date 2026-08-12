import { expect, test } from '@playwright/test';

// Critical journey: the home page renders. Replace/extend with your real
// user journeys (signup, core happy path, a key failure path).
test('home page renders the greeting', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Hello');
});
