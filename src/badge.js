const core = require('@actions/core');
const { formatCost } = require('./utils');

function generateBadgeUrl(cost) {
  const label = 'CI Cost';
  const message = `${formatCost(cost)}/run`;
  const color = cost < 0.10 ? 'brightgreen' : cost < 0.50 ? 'green' : cost < 1.0 ? 'yellow' : cost < 5.0 ? 'orange' : 'red';
  const encoded = encodeURIComponent(`${message}`);
  return `https://img.shields.io/badge/${encodeURIComponent(label)}-${encoded}-${color}`;
}

function generateBadgeEndpointJson(cost) {
  const color = cost < 0.10 ? 'brightgreen' : cost < 0.50 ? 'green' : cost < 1.0 ? 'yellow' : cost < 5.0 ? 'orange' : 'red';
  return {
    schemaVersion: 1,
    label: 'CI Cost',
    message: `${formatCost(cost)}/run`,
    color,
  };
}

async function writeBadgeArtifact(result) {
  const json = generateBadgeEndpointJson(result.totalCost);
  const fs = require('fs');
  const path = require('path');

  const artifactDir = process.env.RUNNER_TEMP || '/tmp';
  const badgePath = path.join(artifactDir, 'pipeprice-badge.json');
  fs.writeFileSync(badgePath, JSON.stringify(json, null, 2));

  core.info(`Badge JSON written to ${badgePath}`);
  return badgePath;
}

module.exports = { generateBadgeUrl, generateBadgeEndpointJson, writeBadgeArtifact };
