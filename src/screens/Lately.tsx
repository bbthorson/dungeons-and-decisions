import type { User } from '../atproto/auth'
import type { Partner } from '../atproto/party'
import { buildFeed, dayOf } from '../domain/feed'
import { classOf } from '../domain/model'
import { nameOf } from '../domain/names'
import { Emblem } from '../Emblem'

const MOST = 20

type Props = { partners: Partner[]; me: User['did']; owner: string; showClasses: boolean }

export function Lately({ partners, me, owner, showClasses }: Props) {
  const feed = buildFeed(partners, { owner, showClasses }).slice(0, MOST)
  const now = new Date()
  return (
    <>
      <h2 className="text-center text-3xl">Lately</h2>
      <ul className="divide-clay/40 divide-y">
        {feed.map(({ key, who, at, did }) => (
          <li key={key} className="flex items-center gap-3 py-3">
            {who.result && showClasses ? (
              <Emblem of={classOf(who.result)} size={36} />
            ) : (
              <span className="bg-plaster size-9 shrink-0 rounded-full" />
            )}
            <div className="min-w-0 break-words">
              <p>
                <strong>{who.did === me ? 'You' : nameOf(who)}</strong> {did}
              </p>
              <p className="text-smoke text-sm">{dayOf(at, now)}</p>
            </div>
          </li>
        ))}
      </ul>
      {partners.some(({ error }) => error) && <p className="text-sm">Some of this couldn't be loaded.</p>}
    </>
  )
}
