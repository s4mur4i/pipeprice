const { buildHistoryEntry, appendToHistory, getMonthlyStats } = require('../src/history');
const fs = require('fs');
const path = require('path');
const os = require('os');

describe('history', () => {
  test('buildHistoryEntry creates correct structure', () => {
    const result = {
      timestamp: '2026-02-10T12:00:00Z',
      workflow: 'CI',
      runId: 123,
      ref: 'refs/heads/main',
      sha: 'abc',
      totalCost: 0.24,
      totalDuration: 847,
      jobs: [{ name: 'build', runner: 'ubuntu-latest', durationSeconds: 222, cost: 0.02, conclusion: 'success' }],
    };
    const entry = buildHistoryEntry(result);
    expect(entry.totalCost).toBe(0.24);
    expect(entry.jobs).toHaveLength(1);
  });

  test('appendToHistory creates new file', () => {
    const tmpPath = path.join(os.tmpdir(), `pipeprice-test-${Date.now()}.json`);
    const entry = { date: '2026-02-10', totalCost: 0.1 };
    const history = appendToHistory(tmpPath, entry);
    expect(history).toHaveLength(1);
    fs.unlinkSync(tmpPath);
  });

  test('getMonthlyStats filters current month', () => {
    const now = new Date();
    const history = [
      { date: now.toISOString(), totalCost: 0.5 },
      { date: now.toISOString(), totalCost: 0.3 },
      { date: '2020-01-01T00:00:00Z', totalCost: 100 },
    ];
    const stats = getMonthlyStats(history);
    expect(stats.totalCost).toBeCloseTo(0.8);
    expect(stats.runCount).toBe(2);
  });
});
