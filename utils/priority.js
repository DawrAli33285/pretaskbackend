const MS_PER_DAY = 24 * 60 * 60 * 1000;

/**
 * Mock "AI" priority score (0-100).
 * Higher quantity and closer due date = higher priority.
 * Urgency weighs 60%, volume 40%. Completed orders score 0.
 */
function calculatePriority({ quantity, dueDate, status }, now = new Date()) {
  if (status === 'Completed') return 0;

  const due = new Date(`${dueDate}T00:00:00Z`);
  const today = new Date(
    Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate())
  );
  const daysLeft = Math.round((due - today) / MS_PER_DAY);

  // Overdue/today = 100, decays linearly to 0 at 30+ days out
  const urgency = daysLeft <= 0 ? 100 : Math.max(0, 100 - (daysLeft / 30) * 100);
  // 1000+ units = max volume score
  const volume = Math.min(quantity / 1000, 1) * 100;

  return Math.round(0.6 * urgency + 0.4 * volume);
}

module.exports = { calculatePriority };
