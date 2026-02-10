function formatDuration(seconds) {
  const mins = Math.floor(seconds / 60);
  const secs = Math.round(seconds % 60);
  return `${mins}m ${String(secs).padStart(2, '0')}s`;
}

function formatCost(cost) {
  if (cost < 0.01) return `$${cost.toFixed(4)}`;
  return `$${cost.toFixed(2)}`;
}

function parseDuration(startedAt, completedAt) {
  if (!startedAt || !completedAt) return 0;
  const start = new Date(startedAt);
  const end = new Date(completedAt);
  return Math.max(0, (end - start) / 1000);
}

const MARKER = '<!-- pipeprice-cost-report -->';

module.exports = { formatDuration, formatCost, parseDuration, MARKER };
