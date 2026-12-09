import { expect, test } from '@playwright/test';

const accessCode = process.env.CATALOG_ACCESS_CODE ?? '';

test('позитивний сценарій: збереження примітки та повторний вхід', async ({
  page,
  browser,
}) => {
  test.skip(!accessCode, 'Налаштуйте CATALOG_ACCESS_CODE');

  await page.goto('/');
  await page.getByLabel('Код студента').fill(accessCode);

  const refreshPromise = page.waitForResponse(
    res =>
      res.url().includes('learn-catalog-api.earlold.deno.net/success') &&
      res.status() === 200
  );
  await page.getByRole('button', { name: 'Оновити каталог' }).click();
  await refreshPromise;

  await page.getByRole('button', { name: 'Відкрити деталі' }).first().click();
  await page.getByLabel('Власна примітка').fill('Готово для E2E');
  await page.getByRole('button', { name: 'Зберегти примітку' }).click();
  await expect(page.getByTestId('saved-note')).toHaveText('Готово для E2E');

  const context = await browser.newContext();
  try {
    const freshPage = await context.newPage();
    await freshPage.goto('http://127.0.0.1:8098');
    await expect(freshPage.getByText('Мій каталог навчання')).toBeVisible();
  } finally {
    await context.close();
  }
});

test('негативний сценарій: некоректне введення лишає попередній запис', async ({
  page,
}) => {
  test.skip(!accessCode, 'Налаштуйте CATALOG_ACCESS_CODE');

  await page.goto('/');
  await page.getByRole('button', { name: 'Відкрити деталі' }).nth(1).click();
  await page.getByLabel('Власна примітка').fill('Попередня нотатка');
  await page.getByRole('button', { name: 'Зберегти примітку' }).click();
  await expect(page.getByTestId('saved-note')).toHaveText('Попередня нотатка');

  await page.getByLabel('Власна примітка').fill('   ');
  await page.getByRole('button', { name: 'Зберегти примітку' }).click();
  await expect(page.getByTestId('saved-note')).toHaveText('Попередня нотатка');
});
