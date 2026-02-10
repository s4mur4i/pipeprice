const core = require('@actions/core');
const github = require('@actions/github');
const { calculateWorkflowCost } = require('./calculate');
const { postOrUpdateComment } = require('./comment');
const { writeBadgeArtifact } = require('./badge');
const { saveHistory } = require('./history');
const { writeSummary } = require('./summary');

async function run() {
  try {
    const token = core.getInput('github-token', { required: true });
    const selfHostedRate = parseFloat(core.getInput('self-hosted-rate') || '0');
    const commentOnPr = core.getInput('comment-on-pr') !== 'false';
    const includeBadge = core.getInput('include-badge') === 'true';
    const platformFee = parseFloat(core.getInput('platform-fee') || '0.002');

    const octokit = github.getOctokit(token);
    const context = github.context;

    core.info(`Calculating costs for run ${context.runId}...`);

    // Calculate costs
    const result = await calculateWorkflowCost(octokit, context, {
      selfHostedRate,
      platformFee,
    });

    core.info(`Total cost: ${result.totalCostFormatted} (${result.totalDurationFormatted})`);

    // Set outputs
    core.setOutput('total-cost', result.totalCost.toString());
    core.setOutput('total-duration', result.totalDuration.toString());

    // Save history
    const { stats } = await saveHistory(result);

    // Write job summary
    await writeSummary(result, stats);

    // PR comment
    if (commentOnPr && context.payload.pull_request) {
      core.info('Posting cost comment on PR...');
      await postOrUpdateComment(octokit, context, result);
    }

    // Badge
    if (includeBadge) {
      core.info('Generating badge artifact...');
      await writeBadgeArtifact(result);
    }

    core.info('PipePrice complete! 💰');
  } catch (error) {
    core.setFailed(`PipePrice failed: ${error.message}`);
  }
}

run();
