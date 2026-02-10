const { getRunnerRate } = require('./rates');
const { parseDuration, formatDuration, formatCost } = require('./utils');

async function calculateWorkflowCost(octokit, context, options = {}) {
  const { selfHostedRate = 0, platformFee = 0.002 } = options;
  const { owner, repo } = context.repo;
  const runId = context.runId;

  const { data } = await octokit.rest.actions.listJobsForWorkflowRun({
    owner,
    repo,
    run_id: runId,
  });

  const jobs = data.jobs
    .filter(job => job.status === 'completed')
    .map(job => {
      const labels = job.labels || [];
      const runnerName = labels[0] || job.runner_name || 'unknown';
      const rate = getRunnerRate(runnerName, labels, selfHostedRate);
      const durationSeconds = parseDuration(job.started_at, job.completed_at);
      const durationMinutes = durationSeconds / 60;
      const cost = durationMinutes * rate + durationMinutes * platformFee;

      return {
        name: job.name,
        runner: runnerName,
        labels,
        durationSeconds,
        durationFormatted: formatDuration(durationSeconds),
        rate,
        platformFee,
        cost,
        costFormatted: formatCost(cost),
        conclusion: job.conclusion,
      };
    });

  const totalDuration = jobs.reduce((sum, j) => sum + j.durationSeconds, 0);
  const totalCost = jobs.reduce((sum, j) => sum + j.cost, 0);

  return {
    runId,
    jobs,
    totalDuration,
    totalDurationFormatted: formatDuration(totalDuration),
    totalCost,
    totalCostFormatted: formatCost(totalCost),
    timestamp: new Date().toISOString(),
    workflow: context.workflow,
    ref: context.ref,
    sha: context.sha,
  };
}

module.exports = { calculateWorkflowCost };
