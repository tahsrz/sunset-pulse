import { expect, test } from '@playwright/test';
import disclosure from '../config/brokerage-disclosure.json';

for (const width of [390, 1440]) {
  test(`IABS shows the site brokerage and a working completed PDF at ${width}px`, async ({ page, request }, testInfo) => {
    test.setTimeout(90_000);
    await page.setViewportSize({ width, height: 900 });
    const navigation = await page.goto('/iabs', { waitUntil: 'domcontentloaded' });
    expect(navigation?.ok()).toBe(true);
    // Contact details must already be in the public HTML, without waiting for a visitor profile.
    const html = await navigation!.text();
    expect(html).toContain(disclosure.brokerage.name);
    expect(html).not.toContain('Lion Drive');
    await expect(page.getByRole('region', { name: 'Sponsoring broker', exact: true })).toContainText('Real Broker, LLC');
    await expect(page.getByRole('region', { name: 'Designated broker', exact: true })).toContainText('Michael Yarrito');
    await expect(page.getByRole('region', { name: 'Sales agent', exact: true })).toContainText('Tahsin Reza');
    await expect(page.getByRole('link', { name: 'IABS PDF', exact: true })).toHaveAttribute('href', disclosure.pdfPath);
    await expect(page.getByRole('link', { name: 'Open printable IABS PDF' })).toHaveAttribute('href', disclosure.pdfPath);
    const pdf = await request.get(disclosure.pdfPath);
    expect(pdf.ok()).toBe(true);
    expect(pdf.headers()['content-type']).toContain('application/pdf');
    expect(pdf.headers()['x-frame-options']).toBe('SAMEORIGIN');
    expect(pdf.headers()['content-security-policy']).toContain("frame-ancestors 'self'");
    expect((await pdf.body()).subarray(0, 5).toString()).toBe('%PDF-');
    expect(navigation?.headers()['x-frame-options']).toBe('DENY');
    const downloaded = page.waitForEvent('download');
    await page.getByRole('link', { name: 'Download IABS PDF' }).click();
    expect((await downloaded).suggestedFilename()).toBe('tahsin-reza-real-broker-iabs.pdf');
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
    await page.screenshot({ path: testInfo.outputPath(`iabs-${width}.png`), fullPage: width === 390 });
  });
}
