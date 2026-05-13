/**
 * Deterministic 3-stop gradient palette derived from an arbitrary seed.
 * Used as a fallback cover when API artwork is missing or fails to load.
 */

const PALETTES: [string, string, string][] = [
  ["#ff5a5f", "#7c3aed", "#0ea5e9"],
  ["#ec4899", "#8b5cf6", "#1d4ed8"],
  ["#fbbf24", "#f97316", "#7c2d12"],
  ["#fde68a", "#f59e0b", "#9a3412"],
  ["#06b6d4", "#1d4ed8", "#0f172a"],
  ["#22d3ee", "#3b82f6", "#1e1b4b"],
  ["#fb923c", "#dc2626", "#581c87"],
  ["#fde047", "#84cc16", "#064e3b"],
  ["#a78bfa", "#6366f1", "#020617"],
  ["#c4b5fd", "#7c3aed", "#1e1b4b"],
  ["#f472b6", "#a855f7", "#1e1b4b"],
  ["#34d399", "#0ea5e9", "#0c0a09"],
];

function hash(seed: string): number {
  let h = 2166136261;
  for (let i = 0; i < seed.length; i++) {
    h ^= seed.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

export function paletteFor(seed: string): [string, string, string] {
  return PALETTES[hash(seed) % PALETTES.length];
}
