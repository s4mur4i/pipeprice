const { getRunnerRate } = require('../src/rates');

describe('getRunnerRate', () => {
  test('returns correct rate for ubuntu-latest', () => {
    expect(getRunnerRate('ubuntu-latest', ['ubuntu-latest'])).toBe(0.008);
  });

  test('returns correct rate for windows-latest', () => {
    expect(getRunnerRate('windows-latest', ['windows-latest'])).toBe(0.016);
  });

  test('returns correct rate for macos-latest', () => {
    expect(getRunnerRate('macos-latest', ['macos-latest'])).toBe(0.064);
  });

  test('returns correct rate for larger runners', () => {
    expect(getRunnerRate('ubuntu-latest-16-cores', ['ubuntu-latest-16-cores'])).toBe(0.064);
  });

  test('returns self-hosted rate when label present', () => {
    expect(getRunnerRate('my-runner', ['self-hosted', 'linux'], 0.005)).toBe(0.005);
  });

  test('returns default linux rate for unknown runners', () => {
    expect(getRunnerRate('unknown-runner', [])).toBe(0.008);
  });

  test('matches macos xlarge pattern', () => {
    expect(getRunnerRate('macos-15-xlarge', ['macos-15-xlarge'])).toBe(0.16);
  });

  test('matches macos large pattern', () => {
    expect(getRunnerRate('macos-14-large', ['macos-14-large'])).toBe(0.12);
  });
});
