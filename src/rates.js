// GitHub Actions runner pricing (USD per minute) — 2026
const RUNNER_RATES = {
  // Standard Linux
  'ubuntu-latest': 0.008,
  'ubuntu-24.04': 0.008,
  'ubuntu-22.04': 0.008,
  'ubuntu-20.04': 0.008,

  // Standard Windows
  'windows-latest': 0.016,
  'windows-2022': 0.016,
  'windows-2019': 0.016,

  // Standard macOS
  'macos-latest': 0.064,
  'macos-15': 0.064,
  'macos-14': 0.064,
  'macos-13': 0.064,

  // Larger Linux runners
  'ubuntu-latest-4-cores': 0.016,
  'ubuntu-latest-8-cores': 0.032,
  'ubuntu-latest-16-cores': 0.064,
  'ubuntu-latest-32-cores': 0.128,
  'ubuntu-latest-64-cores': 0.256,

  // Larger Windows runners
  'windows-latest-8-cores': 0.064,
  'windows-latest-16-cores': 0.128,
  'windows-latest-32-cores': 0.256,
  'windows-latest-64-cores': 0.512,

  // macOS larger
  'macos-latest-large': 0.12,
  'macos-latest-xlarge': 0.16,
  'macos-13-large': 0.12,
  'macos-13-xlarge': 0.16,
  'macos-14-large': 0.12,
  'macos-14-xlarge': 0.16,
  'macos-15-large': 0.12,
  'macos-15-xlarge': 0.16,
};

// Patterns for fuzzy matching
const RATE_PATTERNS = [
  { pattern: /^ubuntu.*-(\d+)-cores?$/i, baseRate: 0.008, multiplierFn: (cores) => cores / 2 },
  { pattern: /^windows.*-(\d+)-cores?$/i, baseRate: 0.016, multiplierFn: (cores) => cores / 2 },
  { pattern: /macos.*xlarge/i, rate: 0.16 },
  { pattern: /macos.*large/i, rate: 0.12 },
  { pattern: /macos/i, rate: 0.064 },
  { pattern: /windows/i, rate: 0.016 },
  { pattern: /ubuntu|linux/i, rate: 0.008 },
];

function getRunnerRate(runnerName, labels = [], selfHostedRate = 0) {
  // Check if self-hosted
  if (labels.includes('self-hosted')) {
    return selfHostedRate;
  }

  // Exact match
  const name = runnerName?.toLowerCase() || '';
  if (RUNNER_RATES[name] !== undefined) {
    return RUNNER_RATES[name];
  }

  // Check labels for known runners
  for (const label of labels) {
    const lower = label.toLowerCase();
    if (RUNNER_RATES[lower] !== undefined) {
      return RUNNER_RATES[lower];
    }
  }

  // Pattern matching
  const allNames = [name, ...labels.map(l => l.toLowerCase())];
  for (const n of allNames) {
    for (const { pattern, baseRate, multiplierFn, rate } of RATE_PATTERNS) {
      const match = n.match(pattern);
      if (match) {
        if (rate !== undefined) return rate;
        if (baseRate && multiplierFn && match[1]) {
          return baseRate * multiplierFn(parseInt(match[1], 10));
        }
      }
    }
  }

  // Default to Linux rate
  return 0.008;
}

module.exports = { RUNNER_RATES, RATE_PATTERNS, getRunnerRate };
