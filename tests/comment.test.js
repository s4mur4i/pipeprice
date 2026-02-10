const { buildCommentBody } = require('../src/comment');
const { MARKER } = require('../src/utils');

describe('buildCommentBody', () => {
  const mockResult = {
    jobs: [
      { name: 'build', runner: 'ubuntu-latest', durationFormatted: '3m 42s', costFormatted: '$0.04' },
      { name: 'test', runner: 'ubuntu-latest', durationFormatted: '8m 15s', costFormatted: '$0.08' },
    ],
    totalDurationFormatted: '11m 57s',
    totalCostFormatted: '$0.12',
    runId: 12345,
  };

  test('includes marker for update detection', () => {
    const body = buildCommentBody(mockResult);
    expect(body).toContain(MARKER);
  });

  test('includes all jobs', () => {
    const body = buildCommentBody(mockResult);
    expect(body).toContain('build');
    expect(body).toContain('test');
  });

  test('includes total', () => {
    const body = buildCommentBody(mockResult);
    expect(body).toContain('$0.12');
    expect(body).toContain('11m 57s');
  });
});
