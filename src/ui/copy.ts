/** One-liners in the voice of a dry co-driver. */
export function verdict(score: number, guessed: boolean): string {
  if (!guessed) return "Time's up. No pin dropped.";
  if (score >= 5000) return 'Bang on.';
  if (score >= 4000) return 'Practically local.';
  if (score >= 2500) return 'Right neighbourhood, roughly.';
  if (score >= 1000) return 'Same part of the world, at least.';
  return 'Took the scenic route.';
}

export function tripVerdict(total: number): string {
  if (total >= 22500) return 'Human sat-nav.';
  if (total >= 17500) return 'You could drive this without a map.';
  if (total >= 12500) return 'Solid navigating.';
  if (total >= 7500) return 'Some wrong turns, but you got there.';
  return 'Every journey starts somewhere.';
}
