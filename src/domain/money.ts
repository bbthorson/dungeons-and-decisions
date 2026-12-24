/** Amounts are whole cents: atproto records can't hold decimals. Dollars only, for now. */

const MOST = 100_000_000_000

/** Reads what someone typed, like "$1,200" or "45.50". Null when blank, zero or not an amount. */
export function parseMoney(text: string): number | null {
  const trimmed = text.trim().replace(/^\$\s*/, '')
  if (!/^(\d+|\d{1,3}(,\d{3})+)(\.\d{1,2})?$/.test(trimmed)) return null
  const cents = Math.round(Number(trimmed.replaceAll(',', '')) * 100)
  return cents > 0 && cents <= MOST ? cents : null
}

/** Leaves off the cents when there are none. */
export function formatMoney(cents: number): string {
  return (cents / 100).toLocaleString('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: cents % 100 === 0 ? 0 : 2,
  })
}
