import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { chromium, expect, test as base, type BrowserContext } from '@playwright/test'

const extensionPath = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  '../.output/chrome-mv3',
)

// Loads the built extension (run `pnpm run build` first) into real Chromium
// and checks the popup DOM. Relies on the background service worker for the
// extension id; if you delete background.ts, resolve the id another way.
export const test = base.extend<{
  context: BrowserContext
  extensionId: string
}>({
  context: async ({}, use) => {
    const context = await chromium.launchPersistentContext('', {
      channel: 'chromium',
      headless: true,
      args: [
        `--disable-extensions-except=${extensionPath}`,
        `--load-extension=${extensionPath}`,
      ],
    })
    await use(context)
    await context.close()
  },
  extensionId: async ({ context }, use) => {
    let [serviceWorker] = context.serviceWorkers()
    if (!serviceWorker) {
      serviceWorker = await context.waitForEvent('serviceworker')
    }
    const extensionId = serviceWorker.url().split('/')[2]
    if (!extensionId) throw new Error('extension id not found in service worker url')
    await use(extensionId)
  },
})

test('popup renders greeting in real DOM', async ({ context, extensionId }) => {
  const page = await context.newPage()
  await page.goto(`chrome-extension://${extensionId}/popup.html`)

  await expect(page.locator('h1')).toBeVisible()
  await expect(page.locator('#message')).toHaveText('Hello, popup!')
})
