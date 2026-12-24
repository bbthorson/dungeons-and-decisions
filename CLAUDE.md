# Hearth & Hoard

A static React app (Vite, TypeScript, Tailwind) served by a Cloudflare Worker with no script.
There is no backend: the browser talks straight to each partner's atproto account host. Keep it that
way unless a feature truly can't work without a server (reminders, for example).

## Commands

- `npm run check`: lint, unit tests, types, build. Run before committing.
- `npm run devnet` and `npm run dev:local`: a local atproto network and the app pointed at it.
- `npm run e2e`: the two-person flow in real browsers. Restart the devnet first. Run it after changing
  anything in `src/atproto`, `lexicons` or the screens.

## Where things are

- `app.config.json`: the namespace for our data types, and the production address. The only place either is written.
- `lexicons/*.json`: data types, with `{{nsid}}` for the namespace. `scripts/lexicons.mjs` generates
  `src/lexicons`, which is not committed. Import types from there and never spell out an NSID.
- `src/atproto`: sign-in (`auth.ts`), permissions (`client-metadata.ts`), and reading and writing a party (`party.ts`).
  Screens call these and never the SDK.
- `src/domain`: pure logic and writing, no network or React.
- `src/Menu.tsx`: the layout, a trifold menu with six faces. The folding is in `src/index.css`. See "The menu" in `docs/brand.md`
  before adding a screen.
- `src/screens`, `src/ui.tsx`: what's on the faces. The privacy page (`Back.tsx`) must stay true when data or services change.

## How a party works

People see "table". Code and data types say `party`.

- A party is one `memberspace` space owned by whoever created it, with the key `self`, so an account owns at most one.
- **People write only to their own account.** Nobody can edit or delete their partner's records. Model shared
  things as separate records from each person: goal progress is a sum of contributions, never a shared number.
- Joining means writing a `member` record. Until then a party doesn't appear in the partner's list of
  spaces, which is why the invite link has to name it. The link is not a secret; the owner's member list decides access.
- Removing a partner stops new access at once, but a tab they already have open can read for up to 10 minutes.
  Their records stay in their account.
- There are no live updates. The party is read again when the window regains focus.

## Rules

- The repo, Worker and live address keep the old name, Dungeons & Decisions. Read `docs/brand.md` before writing words people will see or styling a screen.
  Where `docs/product.md` differs, the brand guide wins.
- Spaces are private but **not encrypted**. Never add a field for card numbers, account numbers or credentials.
- Everything on rpg.actor is public. Publishing there must be opt-in, and must leave out anything financial, including
  a character's origin (`ORIGINS` reveals credit history and business ownership).
- atproto has no decimals. Rates are integers in hundredths (`src/domain/rates.ts`), and money is in cents (`src/domain/money.ts`).
- A contribution names its goal by owner and key, and outlives it if the partner removes the goal. `tallyGoals` skips those.
- Once a lexicon is published it can only change in compatible ways: add optional fields, don't rename or remove.
- `src/domain/characters.ts` is the writing for classes and tables. `ORIGINS` is left from the old app.
- `src/domain/model.ts` is the quiz and its scoring. Read `docs/model.md` before changing it. The questions are
  ours and untested: say they're inspired by research, never that they're validated. Share and save only a `Result`, never answers, scores or a class name.
- Partners must get the same loadout: give `buildLoadout` cards in an order that doesn't depend on who's looking.
- A new collection goes in both `lexicons/party.json` and `SCOPE` (`client-metadata.ts`); a test holds them together.
  Changing `SCOPE` makes everyone approve the app again: update the wording in `ApproveAgain` (`App.tsx`) to say why.
- Spaces are in beta. Check the installed `@atproto/lex-space` README rather than relying on memory.
