/** Petals on wide screens; phones show the first 16 (CSS in HomePetals). */
const PETALS = 32

/** Evenly spread numbers in 0–1 that look random, the same at every visit. */
const spread = (i: number, step: number) => (i * step) % 1

/**
 * Cherry petals falling over the home screen. Each one gets its own place, size and pace; the
 * negative delays put them all over the screen from the first frame.
 */
export function usePetals() {
  const petals = Array.from({ length: PETALS }, (_, i) => {
    const fall = 16 + spread(i, 0.382) * 11
    return {
      id: i,
      style: {
        /** Starting place, 0 (left edge) to 1 (as far right as the drift needs). */
        '--at': spread(i, 0.618).toFixed(3),
        '--size': `${Math.round(10 + spread(i, 0.271) * 7)}px`,
        '--fall': `${fall.toFixed(1)}s`,
        '--delay': `${(-fall * spread(i, 0.755)).toFixed(1)}s`,
        '--sway': `${(2.6 + spread(i, 0.443) * 1.8).toFixed(1)}s`,
      },
    }
  })
  return { petals }
}
