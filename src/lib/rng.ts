// Deterministic seeded RNG + series helpers used by the chart components.
// Keeping this seeded (rather than Math.random) means charts render the
// same "random walk" on every load and on both server and client.

export function mulberry32(seed: number) {
  let a = seed;
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function series(n: number, seed: number, vol: number, drift: number) {
  const rnd = mulberry32(seed);
  let v = 100;
  const out = [v];
  for (let i = 1; i < n; i++) {
    v = v + (rnd() - 0.5) * vol + drift;
    out.push(v);
  }
  return out;
}

export function buildPath(vals: number[], w: number, h: number, pad: number) {
  const min = Math.min(...vals);
  const max = Math.max(...vals);
  const range = max - min || 1;
  const step = (w - pad * 2) / (vals.length - 1);
  const pts = vals.map((v, i) => {
    const x = pad + i * step;
    const y = pad + (h - pad * 2) * (1 - (v - min) / range);
    return [x, y] as const;
  });
  const d = "M" + pts.map((p) => `${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(" L");
  return { d, pts, min, max };
}
