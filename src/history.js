const core = require('@actions/core');
const fs = require('fs');
const path = require('path');

function buildHistoryEntry(result) {
  return {
    date: result.timestamp,
    workflow: result.workflow,
    runId: result.runId,
    ref: result.ref,
    sha: result.sha,
    totalCost: result.totalCost,
    totalDuration: result.totalDuration,
    jobs: result.jobs.map(j => ({
      name: j.name,
      runner: j.runner,
      duration: j.durationSeconds,
      cost: j.cost,
      conclusion: j.conclusion,
    })),
  };
}

function appendToHistory(historyPath, entry) {
  let history = [];
  if (fs.existsSync(historyPath)) {
    try {
      history = JSON.parse(fs.readFileSync(historyPath, 'utf8'));
    } catch {
      history = [];
    }
  }
  history.push(entry);
  fs.mkdirSync(path.dirname(historyPath), { recursive: true });
  fs.writeFileSync(historyPath, JSON.stringify(history, null, 2));
  return history;
}

function getMonthlyStats(history) {
  const now = new Date();
  const month = now.getMonth();
  const year = now.getFullYear();

  const thisMonth = history.filter(e => {
    const d = new Date(e.date);
    return d.getMonth() === month && d.getFullYear() === year;
  });

  const totalCost = thisMonth.reduce((s, e) => s + e.totalCost, 0);
  const runCount = thisMonth.length;

  return { totalCost, runCount, month: month + 1, year };
}

async function saveHistory(result) {
  const artifactDir = process.env.RUNNER_TEMP || '/tmp';
  const historyPath = path.join(artifactDir, 'pipeprice-history.json');
  const entry = buildHistoryEntry(result);
  const history = appendToHistory(historyPath, entry);
  const stats = getMonthlyStats(history);

  core.info(`History: ${history.length} entries, month cost: $${stats.totalCost.toFixed(2)} across ${stats.runCount} runs`);
  return { historyPath, entry, stats };
}

module.exports = { buildHistoryEntry, appendToHistory, getMonthlyStats, saveHistory };
