/**
 * Seedable pseudo-random generator (mulberry32).
 * Returns a function that yields numbers in [0, 1), like Math.random.
 */
export function createRng(seed) {
  let a = seed >>> 0;
  return function rng() {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Fisher–Yates shuffle. Returns a new array; the input is not touched. */
export function shuffle(array, rng = Math.random) {
  const out = [...array];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

/** n distinct elements in random order (all of them if n >= length). */
export function pickN(array, n, rng = Math.random) {
  return shuffle(array, rng).slice(0, n);
}

/** Copy of the question with shuffled options and `correcta` pointing at the same answer. */
export function shuffleOptions(question, rng = Math.random) {
  const order = shuffle(question.opciones.map((_, i) => i), rng);
  return {
    ...question,
    opciones: order.map((i) => question.opciones[i]),
    correcta: order.indexOf(question.correcta),
  };
}
