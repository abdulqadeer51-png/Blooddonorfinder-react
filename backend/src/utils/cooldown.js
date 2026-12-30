export const COOLDOWN_MONTHS = 6;

export function toMillis(value) {
  if (!value) return 0;
  if (typeof value?.toMillis === 'function') return value.toMillis();
  if (typeof value === 'number') return value;
  if (typeof value === 'string') {
    const parsed = Date.parse(value);
    return Number.isNaN(parsed) ? 0 : parsed;
  }
  return 0;
}

export function getDonationCooldown(docs = []) {
  const latestMs = docs.reduce((max, doc) => Math.max(max, toMillis(doc.createdAt)), 0);
  if (!latestMs) {
    return { canPost: true, lastPostDate: null, nextEligibleDate: null, remainingDays: 0 };
  }

  const nextDate = new Date(latestMs);
  nextDate.setMonth(nextDate.getMonth() + COOLDOWN_MONTHS);

  const diffMs = nextDate.getTime() - Date.now();
  if (diffMs <= 0) {
    return {
      canPost: true,
      lastPostDate: new Date(latestMs).toISOString(),
      nextEligibleDate: nextDate.toISOString(),
      remainingDays: 0,
    };
  }

  return {
    canPost: false,
    lastPostDate: new Date(latestMs).toISOString(),
    nextEligibleDate: nextDate.toISOString(),
    remainingDays: Math.ceil(diffMs / (1000 * 60 * 60 * 24)),
  };
}
