// Deterministic seeded PRNG so the "master roster" template is stable across
// reloads (mulberry32, seeded from a string hash of the entity id).

export function hashSeed(str: string): number {
  let h = 1779033703 ^ str.length
  for (let i = 0; i < str.length; i++) {
    h = Math.imul(h ^ str.charCodeAt(i), 3432918353)
    h = (h << 13) | (h >>> 19)
  }
  return h >>> 0
}

export function mulberry32(seed: number) {
  let a = seed
  return function rand() {
    a |= 0
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

export function makeRng(seedStr: string) {
  const rand = mulberry32(hashSeed(seedStr))
  return {
    next: () => rand(),
    int: (min: number, max: number) => Math.floor(rand() * (max - min + 1)) + min,
    pick: <T,>(arr: T[]): T => arr[Math.floor(rand() * arr.length)],
    bool: (pTrue = 0.5) => rand() < pTrue,
  }
}
