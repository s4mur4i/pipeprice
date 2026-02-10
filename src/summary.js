const core = require('@actions/core');

function buildSummaryMarkdown(result, monthlyStats = null) {
  const rows = result.jobs.map(j =>
    `| ${j.name} | ${j.runner} | ${j.durationFormatted} | ${j.costFormatted} | ${j.conclusion || '-'} |`
  ).join('\n');

  let md = `## 💰 PipePrice — CI Cost Report

| Job | Runner | Duration | Cost | Status |
|-----|--------|----------|------|--------|
${rows}
| **Total** | | **${result.totalDurationFormatted}** | **${result.totalCostFormatted}** | |
`;

  if (monthlyStats) {
    md += `\n📊 **This month:** $${monthlyStats.totalCost.toFixed(2)} across ${monthlyStats.runCount} runs\n`;
  }

  md += `\n<sub>Run ${result.runId} • ${result.timestamp}</sub>\n`;
  return md;
}

async function writeSummary(result, monthlyStats = null) {
  const md = buildSummaryMarkdown(result, monthlyStats);
  await core.summary.addRaw(md).write();
  return md;
}

module.exports = { buildSummaryMarkdown, writeSummary };
