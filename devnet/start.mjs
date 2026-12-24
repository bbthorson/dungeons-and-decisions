// A private atproto network: a DID directory and two account hosts, with a couple
// on separate hosts and our lexicons published. All of it is lost on exit.
import { readFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'
import { TestNetworkNoAppView } from '@atproto/dev-env'

const root = join(import.meta.dirname, '..')
const { nsid } = JSON.parse(readFileSync(join(root, 'app.config.json'), 'utf8'))

// Ports match .env.devnet.
const network = await TestNetworkNoAppView.create({
  plc: { port: 2582 },
  pds: {
    port: 2583,
    hostname: 'localhost',
    // Otherwise the hosts ask a Bluesky server that isn't there for each other's handles.
    bskyAppViewUrl: undefined,
    bskyAppViewDid: undefined,
    bskyAppViewCdnUrlPattern: undefined,
  },
  extraPdses: 1,
  lexiconAuthority: true,
})

const authority = network.lexiconAuthority
const lexicons = join(root, '.lexicons', ...nsid.split('.'))
for (const file of readdirSync(lexicons)) {
  const record = JSON.parse(readFileSync(join(lexicons, file), 'utf8'))
  await authority.agent.com.atproto.repo.createRecord({
    repo: authority.did,
    collection: 'com.atproto.lexicon.schema',
    rkey: record.id,
    record: { $type: 'com.atproto.lexicon.schema', ...record },
  })
}

const accounts = [
  { pds: network.pds, handle: 'alice.test' },
  { pds: network.extraPdses[0], handle: 'bob.test2' },
]
for (const { pds, handle } of accounts) {
  await pds.getAgent().com.atproto.server.createAccount({
    handle,
    email: `${handle}@example.com`,
    password: 'password',
  })
}

console.log('\nLocal network ready. Now run: npm run dev:local')
console.log(`Accounts: ${accounts.map(({ handle }) => handle).join(', ')} (password: "password")`)

for (const signal of ['SIGINT', 'SIGTERM']) {
  process.once(signal, () => void network.close().finally(() => process.exit(0)))
}
