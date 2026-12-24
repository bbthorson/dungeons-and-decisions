import type { ClassKey } from './domain/model'
import barbarian from './emblems/barbarian.svg'
import bard from './emblems/bard.svg'
import monk from './emblems/monk.svg'
import paladin from './emblems/paladin.svg'
import rogue from './emblems/rogue.svg'
import wizard from './emblems/wizard.svg'

const EMBLEMS: Record<ClassKey, string> = { barbarian, bard, monk, paladin, rogue, wizard }

/** The object a character would leave on the table. The class is always written nearby, so it has no alt text. */
export function Emblem({ of, size }: { of: ClassKey; size: number }) {
  return <img src={EMBLEMS[of]} alt="" width={size} height={size} className="shrink-0" />
}
