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

const PHONE = { width: 420, height: 900 }
const DESKTOP = { width: 1360, height: 1400 }

async function person(name, viewport = PHONE) {
  const context = await browser.newContext({ viewport })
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
  if (!(await page.getByLabel('Card name').isVisible())) await page.getByText('Add a card', { exact: true }).click()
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

/** Each question's choice, by its place on screen. `reveals` are the headings after each part. */
async function takeQuiz(page, { start = 'Take the quiz', spending, planning, cards, reveals }) {
  const pick = async (place) => page.locator('fieldset').getByRole('button').nth(place - 1).click()
  const at = (number) => page.getByText(`Question ${number} of 8`).waitFor()
  if (start !== 'Take the quiz') await page.getByText('Read it again').click()
  await page.getByRole('button', { name: start }).click()
  for (const [index, place] of spending.entries()) {
    await at(index + 1)
    if (index === 0) await shoot(page, 'quiz')
    await pick(place)
  }
  await page.getByRole('heading', { name: reveals[0] }).waitFor()
  await shoot(page, 'reveal-1')
  // A wrong tap can be taken back.
  await page.getByRole('button', { name: 'Back' }).click()
  await at(4)
  await shoot(page, 'quiz-back')
  assert.equal(await page.locator('[aria-pressed=true]').count(), 1)
  await pick(spending[3])
  await page.getByRole('button', { name: 'On to planning' }).click()
  for (const [index, place] of planning.entries()) {
    await at(index + 5)
    if (index === 0) await shoot(page, 'quiz-planning')
    await pick(place)
  }
  await page.getByRole('heading', { name: reveals[1] }).waitFor()
  await shoot(page, 'reveal-2')
  await page.getByRole('button', { name: 'One question left' }).click()
  await at(8)
  await pick(cards)
  await page.getByRole('heading', { name: reveals[2] }).waitFor()
  await shoot(page, 'reveal-3')
  await page.getByRole('button', { name: 'Done' }).click()
}

async function addToGoal(page, amount) {
  if (!(await page.getByLabel('How much?').isVisible())) await page.getByText('Add to it').click()
  await page.getByLabel('How much?').fill(amount)
  await page.getByRole('button', { name: 'Add it' }).click()
}

const seesCard = (page, name) => page.getByRole('heading', { name, exact: true }).waitFor()
const picks = (page, row) => page.getByRole('row', { name: row }).waitFor()
const checkForUpdates = (page) => page.getByRole('button', { name: 'Check for updates' }).click()
async function shoot(page, name) {
  // Resizing to fit the full page would set off the menu's folding.
  const fullPage = page.viewportSize().width < 1280
  if (shots) await page.screenshot({ path: `${shots}/${name}.png`, fullPage })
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
    // Anyone can read the back before signing in, and Back turns it over again.
    await alice.getByRole('link', { name: 'What happens to my data?' }).click()
    await alice.getByRole('heading', { name: 'Privacy' }).waitFor()
    await shoot(alice, 'back')
    await alice.goBack()
    await signIn(alice, 'alice.test')
    await alice.getByRole('button', { name: 'Start a table' }).click()
    await enterName(alice, 'Alice')
    await shoot(alice, 'new-table')
    await alice.getByRole('button', { name: 'Add your first card' }).click()
    assert(await alice.getByLabel('Card name').evaluate((field) => field === document.activeElement))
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
    await takeQuiz(alice, { spending: [1, 3, 1, 3], planning: [1, 4, 1], cards: 3, reveals: ['You feel every coin', 'Paladin', 'Deal them all'] })
    await alice.getByRole('heading', { name: 'Paladin' }).waitFor()
    await alice.getByText("You'll see your table once Bob has taken the quiz too.").waitFor()
    await checkForUpdates(bob)
    await bob.getByText('Alice has a character already.').waitFor()
    assert.equal(await bob.getByText('Paladin').count(), 0)
  })

  await step('Bob takes it, and both see the same table', async () => {
    await takeQuiz(bob, { spending: [3, 1, 3, 1], planning: [4, 1, 4], cards: 1, reveals: ['The purse opens easily', 'Barbarian', 'Salt & Honey'] })
    await bob.getByText('What I told Alice').waitFor()
    await checkForUpdates(alice)
    for (const page of [alice, bob]) {
      await page.getByRole('heading', { name: 'Paladin' }).waitFor()
      await page.getByRole('heading', { name: 'Barbarian' }).waitFor()
      await page.getByRole('heading', { name: 'Salt & Honey' }).waitFor()
      // The smaller of the two card answers.
      assert(await page.getByLabel('Keep it simple').isChecked())
    }
    await alice.getByText('Bob took the quiz and sat down as a Barbarian').waitFor()
    for (const tab of ['You', 'Table', 'Lately']) {
      await alice.getByRole('button', { name: tab, exact: true }).click()
      await alice.waitForFunction((name) => document.querySelector('[aria-current=true]')?.textContent === name, tab)
      await shoot(alice, `panel-${tab.toLowerCase()}`)
    }
    await takeQuiz(bob, { start: 'Take the quiz again', spending: [1, 3, 1, 3], planning: [4, 1, 4], cards: 2, reveals: ['You feel every coin', 'Monk', 'The Quiet Corner'] })
    await bob.getByRole('heading', { name: 'The Quiet Corner' }).waitFor()
  })

  await step('They save for a goal together', async () => {
    await alice.getByText('Start a goal').click()
    await alice.getByLabel("What's it for?").fill('Lisbon in May')
    await alice.getByLabel('How much do you need?').fill('lots')
    await alice.getByRole('button', { name: 'Start it' }).click()
    await alice.getByText('Enter an amount in dollars').waitFor()
    await alice.getByLabel('How much do you need?').fill('$3,000')
    const nextYear = new Date().getFullYear() + 1
    await alice.getByLabel('By when?').fill(`${nextYear}-12-28`)
    await alice.getByRole('button', { name: 'Start it' }).click()
    await alice.getByText(`By December 28, ${nextYear}.`).waitFor()
    await addToGoal(alice, '200')
    await alice.getByText('$200 of $3,000').waitFor()
    await checkForUpdates(bob)
    await addToGoal(bob, '60.50')
    await bob.getByText('$260.50 of $3,000').waitFor()
    await bob.getByText('You $60.50').waitFor()
    // Only Alice can remove what's hers.
    await bob.getByText("What's gone in").click()
    assert.equal(await bob.getByRole('button', { name: /^Remove your/ }).count(), 1)
    assert.equal(await bob.getByRole('button', { name: 'Remove Lisbon in May' }).count(), 0)
    await checkForUpdates(alice)
    await alice.getByText('Bob put $60.50 toward Lisbon in May').waitFor()
    await alice.getByRole('button', { name: 'Table', exact: true }).click()
    await alice.waitForFunction(() => document.querySelector('[aria-current=true]')?.textContent === 'Table')
    await shoot(alice, 'goal')
  })

  await step('They leave each other notes', async () => {
    await bob.getByLabel('Leave a note').fill('Found flights!\n$420 each')
    await bob.getByRole('button', { name: 'Leave it' }).click()
    await bob.getByRole('button', { name: /^Remove your note/ }).waitFor()
    await checkForUpdates(alice)
    await alice.getByText('Found flights!').waitFor()
    assert.equal(await alice.getByRole('button', { name: /^Remove your note/ }).count(), 0)
    await alice.waitForTimeout(300)
    await shoot(alice, 'notes')
  })

  await step('Someone who signed in before goals existed approves the app again', async () => {
    const page = await person('alice, earlier', DESKTOP)
    const metadata = '**/src/atproto/client-metadata.ts*'
    await page.route(metadata, async (route) => {
      const response = await route.fetch()
      const body = await response.text()
      const older = body.replace(/,\s*["']goal["'],\s*["']contribution["'],\s*["']note["']/, '')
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
    // On a wide screen the whole inside shows at once.
    await page.waitForTimeout(500)
    await shoot(page, 'desktop-unfolding')
    await page.waitForTimeout(1200)
    for (const name of ['Alice', 'The Quiet Corner', 'Lately']) {
      const { x, width } = await page.getByRole('heading', { name, exact: true }).boundingBox()
      assert(x >= 0 && x + width <= DESKTOP.width, `${name} is off the screen`)
    }
    await shoot(page, 'desktop-open')
    await page.getByRole('link', { name: 'Turn it over' }).click()
    await page.waitForTimeout(1200)
    await shoot(page, 'desktop-back')
    await page.getByRole('link', { name: 'Turn it back' }).click()
    await page.getByText('Read it again').click()
    await page.getByRole('button', { name: 'Sign out' }).click()
    await page.getByLabel('Bluesky or Atmosphere handle').waitFor()
    await page.waitForTimeout(1200)
    await shoot(page, 'desktop-cover')
    await page.context().close()
  })

  await step('Bob finds the table again after a reload', async () => {
    await bob.goto(APP)
    await seesCard(bob, 'Gold')
    await seesCard(bob, 'Freedom')
  })

  await step('Alice finishes the goal, then removes it for both', async () => {
    await addToGoal(alice, '2,739.50')
    await alice.getByText("That's Lisbon in May paid for.").waitFor()
    await shoot(alice, 'goal-reached')
    await alice.getByText("What's gone in").click()
    await alice.getByRole('button', { name: 'Remove Lisbon in May' }).click()
    await alice.getByRole('button', { name: 'Remove the goal' }).click()
    await alice.getByText('What are you two saving for?').waitFor()
    await checkForUpdates(bob)
    await bob.getByText('What are you two saving for?').waitFor()
    // Bob's own contribution is still in his account, but isn't shown.
    assert.equal(await bob.getByText('toward Lisbon in May').count(), 0)
    await bob.getByRole('button', { name: /^Remove your note/ }).click()
    await bob.getByText('Found flights!').waitFor({ state: 'detached' })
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
