// Two people on separate account hosts form a party and see each other's cards.
// Needs a fresh `npm run devnet` and `npm run dev:local` running. Then: npm run e2e
import assert from 'node:assert/strict'
import { mkdirSync } from 'node:fs'
import { createRequire } from 'node:module'

const { chromium } = createRequire(import.meta.url)('playwright')
const APP = 'http://127.0.0.1:5173/'
const shots = process.env.SCREENSHOTS
if (shots) mkdirSync(shots, { recursive: true })

const browser = await chromium.launch()

async function person(name) {
  const context = await browser.newContext({ viewport: { width: 420, height: 900 } })
  context.setDefaultTimeout(15_000)
  const page = await context.newPage()
  page.on('pageerror', (error) => console.error(`[${name}]`, error.message))
  return page
}

async function signIn(page, handle) {
  await page.getByLabel('Bluesky or Atmosphere handle').fill(handle)
  await page.getByRole('button', { name: 'Sign in' }).click()
  await page.waitForURL(/\/oauth\/authorize/)
  await page.locator('input[type=password]').fill('password')
  await page.getByRole('button', { name: /sign in/i }).click()
  await page.getByRole('button', { name: /authorize|accept|allow/i }).waitFor()
  await shoot(page, `consent-${handle}`)
  await page.getByRole('button', { name: /authorize|accept|allow/i }).click()
  await page.waitForURL(`${APP}**`)
}

async function enterName(page, name) {
  await page.getByLabel('Your name').fill(name)
  await page.getByRole('button', { name: 'Continue' }).click()
}

async function addCard(page, { name, issuer, everyday, dining }) {
  await page.getByLabel('Card name').fill(name)
  await page.getByLabel('Issuer').fill(issuer)
  await page.getByLabel('Everyday rate').fill(everyday)
  if (dining) {
    await page.getByText('Bonus categories').click()
    await page.getByLabel('Dining').fill(dining)
  }
  await page.getByRole('button', { name: 'Add card' }).click()
  await page.getByRole('heading', { name, exact: true }).waitFor()
}

const seesCard = (page, name) => page.getByRole('heading', { name, exact: true }).waitFor()
const picks = (page, row) => page.getByRole('row', { name: row }).waitFor()
const checkForUpdates = (page) => page.getByRole('button', { name: 'Check for updates' }).click()
async function shoot(page, name) {
  if (shots) await page.screenshot({ path: `${shots}/${name}.png`, fullPage: true })
}
async function step(name, run) {
  const start = Date.now()
  await run()
  console.log(`ok  ${name} (${Date.now() - start}ms)`)
}

const alice = await person('alice')
const bob = await person('bob')
let link = ''

try {
  await step('Alice signs in, starts a table and adds a card', async () => {
    await alice.goto(APP)
    await shoot(alice, 'sign-in')
    await signIn(alice, 'alice.test')
    await alice.getByRole('button', { name: 'Start a table' }).click()
    await enterName(alice, 'Alice')
    await addCard(alice, { name: 'Gold', issuer: 'Amex', everyday: '1', dining: '4' })
  })

  await step('Bob cannot open the table before he is invited', async () => {
    const did = await alice.evaluate(() => localStorage.getItem('@@atproto/oauth-client-browser(sub)'))
    const { default: config } = await import('../app.config.json', { with: { type: 'json' } })
    link = `${APP}?${new URLSearchParams({ join: `at:space/${did}/${config.nsid}.party/self` })}`
    await bob.goto(link)
    await signIn(bob, 'bob.test2')
    await bob.getByText('@alice.test').waitFor()
    await bob.getByRole('button', { name: 'Join the table' }).click()
    await bob.getByText("You can't open this table").waitFor()
  })

  await step('Alice invites Bob, who joins and sees her card', async () => {
    await alice.getByLabel('Their handle').fill('bob.test2')
    await alice.getByRole('button', { name: 'Invite', exact: true }).click()
    assert.equal(await alice.getByLabel('Invite link').inputValue(), link)
    await bob.getByRole('button', { name: 'Join the table' }).click()
    await enterName(bob, 'Bob')
    await seesCard(bob, 'Gold')
  })

  await step("Bob adds a card, and Alice sees it but can't remove it", async () => {
    await addCard(bob, { name: 'Freedom', issuer: 'Chase', everyday: '1.5' })
    await checkForUpdates(alice)
    await seesCard(alice, 'Freedom')
    await alice.getByText('everything else 1.5x').waitFor()
    assert.equal(await alice.getByRole('button', { name: 'Remove Freedom' }).count(), 0)
    await shoot(alice, 'party-alice')
    await shoot(bob, 'party-bob')
  })

  await step('Both get the same loadout, even where cards tie', async () => {
    await addCard(bob, { name: 'Diner', issuer: 'Citi', everyday: '1', dining: '4' })
    await checkForUpdates(alice)
    await seesCard(alice, 'Diner')
    // Gold and Diner both earn 4x on dining. Gold was added first.
    await picks(alice, /^Dining Gold Yours 4x$/)
    await picks(bob, /^Dining Gold Alice's 4x$/)
    await picks(alice, /^Everything else Freedom Bob's 1.5x$/)
    await picks(bob, /^Everything else Freedom Yours 1.5x$/)
    await alice.getByText("Dinner tonight? Use your Gold. It earns 4x.").waitFor()
    await bob.getByText("Dinner tonight? Use Alice's Gold. It earns 4x.").waitFor()
    await alice.getByLabel('Keep it simple').check()
    await shoot(alice, 'loadout')
    await alice.reload()
    assert(await alice.getByLabel('Keep it simple').isChecked())
  })

  await step('Bob finds the table again after a reload', async () => {
    await bob.goto(APP)
    await seesCard(bob, 'Gold')
    await seesCard(bob, 'Freedom')
  })

  await step('Alice removes her own card, and it goes for Bob too', async () => {
    await alice.getByRole('button', { name: 'Remove Gold' }).click()
    await alice.getByRole('heading', { name: 'Gold', exact: true }).waitFor({ state: 'detached' })
    await checkForUpdates(bob)
    await bob.getByRole('heading', { name: 'Gold', exact: true }).waitFor({ state: 'detached' })
  })

  await step('Alice removes Bob, and neither sees the other', async () => {
    await alice.getByRole('button', { name: 'Remove partner' }).click()
    await alice.getByRole('button', { name: 'Remove them' }).click()
    await alice.getByLabel('Their handle').waitFor()
    assert.equal(await alice.getByRole('heading', { name: 'Freedom', exact: true }).count(), 0)
    // A tab that's already open keeps its read credential until it expires.
    await bob.goto(APP)
    await bob.getByText("You can't open this table").waitFor()
    assert.equal(await bob.getByRole('heading', { name: 'Gold', exact: true }).count(), 0)
  })

  await step('Bob can start a table of his own', async () => {
    await bob.getByRole('button', { name: 'Choose another table' }).click()
    await bob.getByRole('button', { name: 'Start a table' }).click()
    await enterName(bob, 'Bob')
    await bob.getByText('No cards yet.').waitFor()
  })
} catch (error) {
  await shoot(alice, 'failed-alice')
  await shoot(bob, 'failed-bob')
  throw error
} finally {
  await browser.close()
}
