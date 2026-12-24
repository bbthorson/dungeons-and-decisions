# Hearth & Hoard

Helps a couple manage their shared finances and rewards, with each person's money habits
played as an RPG character. The ideas are in [docs/product.md](docs/product.md) and the voice is in
[docs/brand.md](docs/brand.md).

It's a static web app with no backend. Each partner's data lives in their own
[atproto](https://atproto.com) account, inside a private [space](https://atproto.com/guides/spaces) the two share.

**So far:** sign in, start a table, invite a partner by handle, see each other's cards, and
get a loadout: which card to use where. A short quiz gives each person a character, and the couple a table. They can save toward goals together, and leave each other notes.
It's laid out as a folded tavern menu.

**Next:** points, then opt-in
publishing to [rpg.actor](https://rpg.actor).

## Run it

You need Node 24 or newer. No accounts or domain are needed: a local network provides both.

```sh
npm install
npm run devnet      # leave running; prints two test accounts
npm run dev:local   # in a second terminal
```

Open <http://127.0.0.1:5173> (not `localhost`: atproto sign-in requires the IP). Use a second browser
profile to be the other partner. Everything in the local network is lost when it stops.

## Check it

```sh
npm run check   # lint, unit tests, types and build
npm run e2e     # two people share a table, in real browsers
```

`npm run e2e` needs a **freshly started** devnet and `dev:local` running. The first time, also run
`npx --prefix devnet playwright install chromium`.

## Put it online

`npm run deploy` serves it at the `origin` in `app.config.json`. Any address works, `workers.dev` included.

Before people save data they'd mind losing, choose the real `nsid` in `app.config.json`. It names our data
types, and data saved under one name doesn't carry over to another. It should be a domain you control,
reversed: `dnd.example.com` becomes `com.example.dnd`.

Then publish the data types. Sign-in works without this, but the approval screen shows a raw name instead of
"Hearth & Hoard table", and other apps can't look the types up.

1. Add a DNS TXT record at `_lexicon.dnd.example.com` with `did=<the DID of the account that will publish>`.
2. Run `npm run lexicons`, then publish the files in `.lexicons/` from that account, for example with
   [`goat lex publish`](https://github.com/bluesky-social/goat).
