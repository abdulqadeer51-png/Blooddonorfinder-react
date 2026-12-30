import { DONATION_COOLDOWN_MONTHS } from '../constants/appConstants';

export function formatPostedDate(value) {
  if (!value) {
    return new Date().toLocaleDateString('en-US', {
      month: 'short',
      day: '2-digit',
      year: 'numeric',
    });
  }
  if (typeof value?.toDate === 'function') {
    return value.toDate().toLocaleDateString('en-US', {
      month: 'short',
      day: '2-digit',
      year: 'numeric',
    });
  }
  if (typeof value === 'number') {
    return new Date(value).toLocaleDateString('en-US', {
      month: 'short',
      day: '2-digit',
      year: 'numeric',
    });
  }
  if (typeof value === 'string') {
    const parsed = Date.parse(value);
    if (!Number.isNaN(parsed) && value.includes('T')) {
      return new Date(parsed).toLocaleDateString('en-US', {
        month: 'short',
        day: '2-digit',
        year: 'numeric',
      });
    }
    return value;
  }
  return '';
}

export function toTimestampMs(value) {
  if (!value) return 0;
  if (typeof value?.toMillis === 'function') return value.toMillis();
  if (typeof value === 'number') return value;
  if (typeof value === 'string') {
    const parsed = Date.parse(value);
    return Number.isNaN(parsed) ? 0 : parsed;
  }
  return 0;
}

export function getNextEligibleDate(lastPostMs) {
  const next = new Date(lastPostMs);
  next.setMonth(next.getMonth() + DONATION_COOLDOWN_MONTHS);
  return next;
}

/**
 * Checks whether a registered donor can publish another post.
 * Policy: 1 donation post every 6 calendar months per user.
 */
export function getDonationCooldown(donors = [], uid = '') {
  const open = {
    canPost: true,
    lastPostMs: 0,
    lastPostDate: '',
    nextEligibleDate: '',
    remainingDays: 0,
  };
  if (!uid) return open;

  const latestMs = donors
    .filter((d) => d.ownerId === uid && d.sortTime > 0)
    .reduce((max, d) => Math.max(max, d.sortTime), 0);

  if (!latestMs) return open;

  const nextDate = getNextEligibleDate(latestMs);
  const diffMs = nextDate.getTime() - Date.now();

  if (diffMs <= 0) {
    return {
      canPost: true,
      lastPostMs: latestMs,
      lastPostDate: formatPostedDate(latestMs),
      nextEligibleDate: formatPostedDate(nextDate.getTime()),
      remainingDays: 0,
    };
  }

  return {
    canPost: false,
    lastPostMs: latestMs,
    lastPostDate: formatPostedDate(latestMs),
    nextEligibleDate: formatPostedDate(nextDate.getTime()),
    remainingDays: Math.ceil(diffMs / (1000 * 60 * 60 * 24)),
  };
}
