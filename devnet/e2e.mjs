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

const seeWhatItSays = (page) => page.getByRole('button', { name: 'See what that says' }).click()

/** Answers one page of the quiz, a number per question. */
async function answer(page, values) {
  const questions = page.getByRole('group')
  assert.equal(await questions.count(), values.length)
  for (const [index, value] of values.entries()) {
    await questions.nth(index).getByRole('radio').nth(value - 1).check()
  }
}

/** `spending` and `planning` are one answer per question, in order. `reveals` are the headings after each part. */
async function takeQuiz(page, { start = 'Take the quiz', spending, planning, cards, reveals }) {
  await page.getByRole('button', { name: start }).click()
  await answer(page, spending.slice(0, 1))
  await page.getByRole('button', { name: 'Next' }).click()
  await answer(page, spending.slice(1, 3))
  await page.getByRole('button', { name: 'Next' }).click()
  await answer(page, spending.slice(3))
  await seeWhatItSays(page)
  await page.getByRole('heading', { name: reveals[0] }).waitFor()
  await shoot(page, 'reveal-1')
  await page.getByRole('button', { name: 'On to planning' }).click()
  // No way back into a part that's been revealed.
  assert.equal(await page.getByRole('button', { name: 'Back' }).count(), 0)
  await shoot(page, 'quiz-planning')
  for (const at of [0, 2, 4]) {
    await answer(page, planning.slice(at, at + 2))
    if (at < 4) await page.getByRole('button', { name: 'Next' }).click()
  }
  await seeWhatItSays(page)
  await page.getByRole('heading', { name: reveals[1] }).waitFor()
  await shoot(page, 'reveal-2')
  await page.getByRole('button', { name: 'One question left' }).click()
  await page.getByLabel(cards).check()
  await seeWhatItSays(page)
  await page.getByRole('heading', { name: reveals[2] }).waitFor()
  await shoot(page, 'reveal-3')
  await page.getByRole('button', { name: 'Done' }).click()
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

  await step('Alice takes the quiz, and Bob is told but not shown', async () => {
    // Alice hasn't picked by hand on this visit, so the quizzes decide.
    await alice.evaluate(() => localStorage.removeItem('simplicity'))
    await alice.reload()
    await alice.getByRole('button', { name: 'Take the quiz' }).click()
    await alice.getByRole('button', { name: 'Next' }).click()
    // Unanswered questions hold the quiz where it is.
    await alice.getByRole('heading', { name: 'Part 1 of 3: Spending' }).waitFor()
    await shoot(alice, 'quiz')
    await alice.getByRole('button', { name: 'Not now' }).click()
    await takeQuiz(alice, { spending: [1, 1, 5, 5], planning: [6, 6, 6, 6, 6, 6], cards: 'Every edge', reveals: ['You feel every coin', 'Paladin', 'Deal them all'] })
    await alice.getByRole('heading', { name: 'Paladin' }).waitFor()
    await alice.getByText("You'll see your table once Bob has taken the quiz too.").waitFor()
    await checkForUpdates(bob)
    await bob.getByText('Alice has a character already.').waitFor()
    assert.equal(await bob.getByText('Paladin').count(), 0)
  })

  await step('Bob takes it, and both see the same table', async () => {
    await takeQuiz(bob, { spending: [11, 5, 1, 1], planning: [1, 1, 1, 1, 1, 1], cards: 'Keep it simple', reveals: ['The purse opens easily', 'Barbarian', 'Salt & Honey'] })
    await bob.getByRole('heading', { name: 'What I told Alice' }).waitFor()
    await checkForUpdates(alice)
    for (const page of [alice, bob]) {
      await page.getByRole('heading', { name: 'Paladin' }).waitFor()
      await page.getByRole('heading', { name: 'Barbarian' }).waitFor()
      await page.getByRole('heading', { name: 'Salt & Honey' }).waitFor()
      // The smaller of the two card answers.
      assert(await page.getByLabel('Keep it simple').isChecked())
    }
    await shoot(alice, 'characters')
    await takeQuiz(bob, { start: 'Take it again', spending: [1, 1, 5, 5], planning: [1, 1, 1, 1, 1, 1], cards: 'Balanced', reveals: ['You feel every coin', 'Monk', 'The Quiet Corner'] })
    await bob.getByRole('heading', { name: 'The Quiet Corner' }).waitFor()
  })

  await step('Someone who signed in before the quiz existed approves the app again', async () => {
    const page = await person('alice, earlier')
    const metadata = '**/src/atproto/client-metadata.ts*'
    await page.route(metadata, async (route) => {
      const response = await route.fetch()
      const body = await response.text()
      const older = body.replace(/,\s*`\$\{nsid\}\.character`/, '')
      assert.notEqual(older, body)
      // Not cached, so the reload below gets today's version.
      await route.fulfill({ contentType: 'text/javascript', headers: { 'cache-control': 'no-store' }, body: older })
    })
    await page.goto(APP)
    await signIn(page, 'alice.test')
    await seesCard(page, 'Gold')
    await page.unroute(metadata)
    await page.reload()
    await page.getByRole('heading', { name: 'One more approval' }).waitFor().finally(() => shoot(page, 'approve-again'))
    await page.getByRole('button', { name: 'Continue' }).click()
    await page.waitForURL(/\/oauth\/authorize/)
    const password = page.locator('input[type=password]')
    const approve = page.getByRole('button', { name: /authorize|accept|allow/i })
    await password.or(approve).first().waitFor()
    if (await password.isVisible()) {
      await password.fill('password')
      await page.getByRole('button', { name: /sign in/i }).click()
    }
    await approve.click()
    await page.waitForURL(`${APP}**`)
    await seesCard(page, 'Gold')
    await page.getByRole('heading', { name: 'Paladin' }).waitFor()
    await page.context().close()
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
