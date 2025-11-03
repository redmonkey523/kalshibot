export const EV_MAP: Record<number, number> = {
  10: 18,
  25: 47,
  50: 105
};

export function computeProbWidth(probability: number) {
  if (!Number.isFinite(probability)) return 2;
  const normalized = probability <= 1 ? probability * 100 : probability;
  return Math.min(98, Math.max(2, Math.round(normalized)));
}

export function formatCurrency(value: number) {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: value % 1 ? 2 : 0
  }).format(value);
}

export function formatCountdown(diffMs: number) {
  if (diffMs <= 0) {
    return 'Offer reviewing';
  }
  const totalSeconds = Math.floor(diffMs / 1000);
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  if (days > 0) return `${days}d ${hours}h`;
  if (hours > 0) return `${hours}h ${minutes}m`;
  return `${Math.max(1, minutes)}m`;
}

export function getCountdownDeadline(now = Date.now()) {
  const threeDaysMs = 3 * 24 * 60 * 60 * 1000;
  return now + threeDaysMs;
}
