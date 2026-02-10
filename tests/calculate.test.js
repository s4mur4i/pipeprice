const { calculateWorkflowCost } = require('../src/calculate');
const fixture = require('./fixtures/workflow-run.json');

const mockOctokit = {
  rest: {
    actions: {
      listJobsForWorkflowRun: jest.fn().mockResolvedValue({ data: fixture }),
    },
  },
};

const mockContext = {
  repo: { owner: 'test-owner', repo: 'test-repo' },
  runId: 12345,
  workflow: 'CI',
  ref: 'refs/heads/main',
  sha: 'abc123',
};

describe('calculateWorkflowCost', () => {
  test('calculates costs for all jobs', async () => {
    const result = await calculateWorkflowCost(mockOctokit, mockContext, {
      platformFee: 0.002,
    });

    expect(result.jobs).toHaveLength(3);
    expect(result.totalCost).toBeGreaterThan(0);
    expect(result.runId).toBe(12345);
  });

  test('build job uses ubuntu rate', async () => {
    const result = await calculateWorkflowCost(mockOctokit, mockContext);
    const build = result.jobs.find(j => j.name === 'build');
    expect(build.rate).toBe(0.008);
    // 3m42s = 222s = 3.7min, cost = 3.7 * (0.008 + 0.002) = ~0.037
    expect(build.cost).toBeCloseTo(0.037, 2);
  });

  test('deploy job uses macos rate', async () => {
    const result = await calculateWorkflowCost(mockOctokit, mockContext);
    const deploy = result.jobs.find(j => j.name === 'deploy');
    expect(deploy.rate).toBe(0.064);
  });

  test('total duration sums all jobs', async () => {
    const result = await calculateWorkflowCost(mockOctokit, mockContext);
    // 222 + 495 + 130 = 847 seconds
    expect(result.totalDuration).toBe(847);
  });
});
