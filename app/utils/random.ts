export function shuffle<T>(list: readonly T[]): T[] {
  const a = [...list]
  for (let i = a.length - 1; i > 0; i--) {
    const j = (Math.random() * (i + 1)) | 0
    ;[a[i], a[j]] = [a[j]!, a[i]!]
  }
  return a
}

/** Draws up to n distinct items; an item with a higher weight is more likely to be drawn. */
export function weightedSample<T>(pool: readonly T[], n: number, weight: (item: T) => number): T[] {
  const rest = [...pool]
  const out: T[] = []
  while (out.length < n && rest.length) {
    const ws = rest.map(weight)
    let r = Math.random() * ws.reduce((a, b) => a + b, 0)
    let i = 0
    for (; i < rest.length - 1; i++) {
      r -= ws[i]!
      if (r <= 0) break
    }
    out.push(rest.splice(i, 1)[0]!)
  }
  return out
}

/** Shuffles until no two neighbouring items share a key (gives up after `tries`). */
export function shuffleApart<T>(list: readonly T[], key: (item: T) => unknown, tries = 20): T[] {
  let q = [...list]
  for (let t = 0; t < tries; t++) {
    q = shuffle(q)
    if (q.every((x, i) => i === 0 || key(x) === undefined || key(x) !== key(q[i - 1]!))) break
  }
  return q
}
