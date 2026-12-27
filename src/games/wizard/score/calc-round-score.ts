export function calcRoundScore(bid: number, tricks: number): number {
  if (bid === tricks) return 20 + bid * 10
  return -Math.abs(bid - tricks) * 10
}
