const { MARKER, formatDuration, formatCost } = require('./utils');

function buildCommentBody(result) {
  const rows = result.jobs.map(j =>
    `| ${j.name} | ${j.runner} | ${j.durationFormatted} | ${j.costFormatted} |`
  ).join('\n');

  return `${MARKER}
💰 **PipePrice** — CI Cost Report

| Job | Runner | Duration | Cost |
|-----|--------|----------|------|
${rows}
| **Total** | | **${result.totalDurationFormatted}** | **${result.totalCostFormatted}** |

<sub>⚡ Powered by [PipePrice](https://github.com/s4mur4i/pipeprice) — run \`${result.runId}\`</sub>`;
}

async function postOrUpdateComment(octokit, context, result) {
  if (!context.payload.pull_request) return null;

  const { owner, repo } = context.repo;
  const issueNumber = context.payload.pull_request.number;
  const body = buildCommentBody(result);

  // Find existing comment
  const { data: comments } = await octokit.rest.issues.listComments({
    owner,
    repo,
    issue_number: issueNumber,
    per_page: 100,
  });

  const existing = comments.find(c => c.body && c.body.includes(MARKER));

  if (existing) {
    const { data } = await octokit.rest.issues.updateComment({
      owner,
      repo,
      comment_id: existing.id,
      body,
    });
    return data;
  }

  const { data } = await octokit.rest.issues.createComment({
    owner,
    repo,
    issue_number: issueNumber,
    body,
  });
  return data;
}

module.exports = { buildCommentBody, postOrUpdateComment };
