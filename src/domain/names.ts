/** What to call someone: the name they chose, or the best we have. */
export function nameOf(person: { displayName: string | null; handle: string | null; did: string }): string {
  return person.displayName ?? person.handle ?? person.did
}
