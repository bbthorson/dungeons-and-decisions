# Hearth & Hoard: brand guide

Read this before writing any words people will see, or styling a screen.

## The idea

**Hearth & Hoard is a tavern where a couple sorts out their money together.** The hearth is the home they share.
The hoard is what they're building: the trip, the house, the cushion. The app is the tavern keeper, who has seen every
kind of couple come through the door and likes these two.

It should feel like a good place to sit down for five minutes, in daylight: plaster walls, a scrubbed table, something
warm in the cup. Not a dungeon, a casino or a bank.

## The name

- Write **Hearth & Hoard**, with the ampersand. "Hearth and Hoard" only where "&" won't work. Never "H&H".
- "Hoard" means shared treasure. Never use it, or "hoarder", for someone who finds spending hard.

## Voice: the tavern keeper

Warm, observant, brief. Fond of both of you. Says "I" sparingly, and "you two" when it's true.

| Moment | Say | Not |
|---|---|---|
| Arriving | Come in, you two. Your table's ready. | Welcome back, brave adventurers! |
| Adding a card | Just the card's name and what it earns. Never the number, not even for me. | Equip a new weapon |
| Picking a card | Dinner tonight? Use Sam's Gold card. It earns 4x. | Wield the Gold for maximum mana! |
| They differ | One of you counts the coins and one of you orders for the table. Talk before the big purchases. | Warning: low compatibility |
| Reaching a goal | That's Lisbon paid for. Drinks are on the house. | GLORY! The quest is complete! |
| Something broke | I couldn't save that card. Try again in a minute. | You rolled a natural 1! |

### Rules

1. **The money fact comes in plain words.** The flavor goes around it, never in place of it.
2. **Never take sides** between partners, or suggest one is the problem.
3. **Never judge spending.** No scolding for spending, no praise for going without. Never say a goal is behind, or compare who's put in more.
4. **One flourish per screen.** Buttons, labels and settings are plain.
5. **Errors, privacy and permissions are plain.** Say what happened and what to do. Never claim nothing was lost unless we know.
6. **No costume.** No "thee", "huzzah" or "brave adventurer", and no dice jokes.
7. **Short.** If a line works without its joke, check whether it's better that way.

## Words

| We say | For | Notes |
|---|---|---|
| your table | the private space two people share | Code and data types say `party` |
| the hoard | everything they're saving toward | Each goal goes by its own name: "Lisbon in May" |
| character | a person's result from the quiz | Also "class", when comparing |
| the keeper | the voice of the app | Rarely named |
| card, points, rate, fee, balance | exactly those things | Never weapons, mana, spells or loot |

Avoid "tightwad", "spendthrift", "cheap", "splurge" and "bad habit".

## Characters

The writing is in [`src/domain/characters.ts`](../src/domain/characters.ts). Class names are common fantasy words, and each
has a tavern title. The emblem is the one object they'd leave on the table, drawn in [`src/emblems`](../src/emblems):
flat shapes on a round mat in the character's own color.

| Class | Title | Emblem | Mat |
|---|---|---|---|
| Paladin | Keeper of the Purse | A drawstring purse | Wine |
| Monk | Traveler with One Bag | A wooden bowl | Sage |
| Wizard | Reader of the Ledger | An open ledger | Dusk |
| Bard | Singer by Ear | A small lute | Candle |
| Rogue | Planner of the Feast | A brass key | Ink |
| Barbarian | Buyer of the First Round | A big mug | Clay |

- Each is someone the keeper is glad to see. Give a strength, name the hard part kindly, and end warmly. None outranks another.
- Describe only what the quiz measures: how spending feels, and how far ahead someone plans. Don't guess at income, debt or
  credit history.
- A couple's result is a **table**: The Quiet Corner, The Window Seat, The Long Table, or Salt & Honey. Describe the two of
  them together, and end with one thing to do.

## Color

| Name | Hex | Use |
|---|---|---|
| Plaster | `#f3e2d0` | The page |
| Linen | `#fffaf3` | Panels, and text on wine |
| Ink | `#2e1a1f` | Text |
| Smoke | `#6a4a48` | Secondary text |
| Wine | `#7a1f3d` | Buttons, links, progress. The brand color |
| Clay | `#a9705a` | Borders. Never text |
| Candle | `#f0b03f` | Behind the one thing to notice on a screen, with ink text. Never text |
| Sage | `#46643a` | Good news |
| Ember | `#a62b17` | Errors |
| Dusk | `#3b5268` | Emblems only |
| Amber | `#c98524` | Shading on candle, in emblems only |

Ink, smoke, wine, sage and ember all pass WCAG AA (4.5:1) on both plaster and linen. Clay only reaches 3:1, enough for
borders. Ember and wine are both red, so an error always says it's an error in words. Never rely on color alone.

There's no dark theme yet. When there is one, keep it wine-dark, not green: Bardcast is the dark green tavern.

## Type

- **Alegreya** for headings (700) and the keeper's lines (500 italic).
- **Alegreya Sans** for everything else (400, 700). It runs small, so body text is 18px or more.
- **Numbers** use lining, tabular figures (`font-variant-numeric: lining-nums tabular-nums`). Alegreya's usual figures dip
  below the line, which makes rates hard to compare.

Both are free under the Open Font License. Serve them from the app through `@fontsource`, not from Google, so opening the app
tells nobody else. That needs `font-src 'self'` in `public/_headers`.

## The menu

The whole app is one trifold menu, and every new thing belongs on one of its six faces:

| | Left | Middle | Right |
|---|---|---|---|
| **Inside** | You: character, cards, partner, sign out | Your table: goals, which card, advice, and the quiz while you take it | Lately: notes, and what you've each done |
| **Outside** | Ask the keeper (questions) | The small print (privacy, terms) | The cover |

- **The cover is the front door.** Signing in, joining and choosing a table all happen there. It opens once there's a table.
- **The middle comes first,** because on a phone only one page shows at a time. Put what someone needs in a shop there.
- **It unfolds once, just after signing in.** Every other visit opens straight away, and never moves for people who ask
  their device for less motion.
- **The small print must stay true.** Check it whenever what we store, or who we contact, changes.

## Shape and pictures

- Rounded corners, thin clay borders, flat color. No paper textures, burnt edges, scrolls or gothic lettering.
- Pictures show tavern things: a cup, a loaf, a key, a purse, a lit hearth. Simple shapes in the palette.
- The logo isn't designed yet. `public/icon.svg` stands in: a hearth arch with a coin in it.

## Staying clear of Dungeons & Dragons

Use the shared language of fantasy, not that game's. No D&D names, places, creatures, logos, red-and-black styling or
twenty-sided dice, and don't call this "a D&D app" in public. This is common sense, not legal advice. The name
Hearth & Hoard has had a quick web search, not a trademark search. Do a proper one before a public launch.

## What we carry over

- **Every decision ties back to the goal.** People put up with optimizing for the sake of Lisbon.
- **The best card is the one they'll really use.** Simple and followed beats perfect and ignored.
- **Start from here.** Where someone is today is the beginning, never a failure.
