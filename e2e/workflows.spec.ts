import { test, expect, type APIRequestContext } from '@playwright/test';

async function createTestTicket(request: APIRequestContext) {
  await request.post('/api/demo-session', { data: {} });
  const response = await request.post('/api/tickets', { data: {
    customer: 'Test Müşterisi', contact: 'test@example.com', deviceType: 'Telefon',
    brand: 'Apple', model: 'iPhone 13', serial: 'TEST-123',
    description: 'Şarj bağlantısı kontrol edilecek.', priority: 'Kritik',
  } });
  expect(response.status()).toBe(201);
  return (await response.json()) as { code: string };
}

test('boş sistem başlangıcı', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByText('Henüz servis kaydı yok')).toBeVisible();
  await expect(page.locator('tbody tr')).toHaveCount(0);
  await expect(page.getByText('0 aktif teknisyen')).toBeVisible();
});

test('operasyon ekranında filtreleme ve kayıt detayı', async ({ page, request }) => {
  await createTestTicket(request);
  await page.goto('/');
  await expect(page.getByRole('heading', { name: 'Servis masası' })).toBeVisible();
  await page.getByLabel('Önceliğe göre filtrele').selectOption('Kritik');
  await expect(page.locator('tbody tr').first()).toBeVisible();
  await expect(page.locator('tbody tr').first()).toContainText('Kritik');
  await page.locator('tbody tr').first().getByRole('button').click();
  await expect(page.getByRole('dialog')).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Servis bilgileri' })).toBeVisible();
  await expect(page.getByRole('dialog').getByLabel('Durum', { exact: true })).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog')).toHaveCount(0);
});

test('takip koduyla müşteri portalı', async ({ page, request }) => {
  const { code } = await createTestTicket(request);
  await page.goto('/');
  await page.getByRole('button', { name: 'Müşteri portalı' }).click();
  await expect(page).toHaveURL(/\/portal$/);
  await page.getByLabel('Takip kodu').fill(code);
  await page.getByRole('button', { name: 'Sorgula' }).click();
  await expect(page.getByRole('heading', { name: 'Tahmini maliyet' })).toBeVisible();
  await page.getByLabel('Takip kodu').fill('KT-BULUNAMADI');
  await page.getByRole('button', { name: 'Sorgula' }).click();
  await expect(page.getByRole('alert')).toContainText('kayıt bulunamadı');
});

test('mobil gezinme ve yeni kayıt formu', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  await page.getByRole('button', { name: 'Menüyü aç' }).click();
  await page.getByRole('button', { name: 'Servis kayıtları' }).click();
  await expect(page.getByRole('heading', { name: 'Servis kayıtları' })).toBeVisible();
  await page.getByRole('button', { name: 'Yeni servis kaydı' }).first().click();
  await expect(page.getByRole('dialog')).toBeVisible();
  await expect(page.getByLabel('Seri numarası')).toBeVisible();
});
