# 💰 PipePrice

**Know what your CI/CD actually costs.** Per-PR cost comments, badges, and dashboards.

[![CI](https://github.com/s4mur4i/pipeprice/actions/workflows/test.yml/badge.svg)](https://github.com/s4mur4i/pipeprice/actions/workflows/test.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)

---

## 🚀 Quick Start

Add to the **end** of any workflow:

```yaml
jobs:
  # ... your existing jobs ...

  cost-report:
    needs: [build, test] # list all your jobs
    if: always()
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: s4mur4i/pipeprice@v1
        with:
          github-token: ${{ secrets.GITHUB_TOKEN }}
```

That's it! PipePrice will:
- 💬 **Comment on PRs** with a cost breakdown table
- 📊 **Add a summary** to the Actions run page
- 📈 **Track costs** over time

## 📸 What You Get

### PR Comment
```
💰 PipePrice — CI Cost Report

| Job      | Runner        | Duration | Cost  |
|----------|---------------|----------|-------|
| build    | ubuntu-latest | 3m 42s   | $0.04 |
| test     | ubuntu-latest | 8m 15s   | $0.08 |
| deploy   | macos-latest  | 2m 10s   | $0.14 |
| **Total**|               | **14m 07s** | **$0.26** |

⚡ Powered by PipePrice
```

### Job Summary
A detailed cost table appears directly in the GitHub Actions run summary page.

## ⚙️ Configuration

| Input | Description | Default |
|-------|-------------|---------|
| `github-token` | GitHub token for API access | `${{ github.token }}` |
| `self-hosted-rate` | Cost per minute for self-hosted runners (USD) | `0` |
| `comment-on-pr` | Post/update cost comment on PRs | `true` |
| `include-badge` | Generate badge data artifact | `false` |
| `platform-fee` | Platform fee per minute (USD) | `0.002` |

## 💲 Pricing Reference (GitHub Actions 2026)

| Runner | Rate/min |
|--------|----------|
| `ubuntu-latest` | $0.008 |
| `windows-latest` | $0.016 |
| `macos-latest` (3-core) | $0.064 |
| `macos-*-large` (6-core) | $0.12 |
| `macos-*-xlarge` (12-core) | $0.16 |
| Larger Linux (per 2-core) | +$0.008 |
| Platform fee | $0.002/min |
| Self-hosted | Configurable |

## 🏷️ Cost Badge

Enable badges to show CI cost in your README:

```yaml
- uses: s4mur4i/pipeprice@v1
  with:
    github-token: ${{ secrets.GITHUB_TOKEN }}
    include-badge: 'true'
```

Then add to your README:
```markdown
![CI Cost](https://img.shields.io/endpoint?url=YOUR_BADGE_URL)
```

## 🦊 GitLab CI Support

See [docs/gitlab.md](docs/gitlab.md) for GitLab CI integration.

## 📖 Documentation

- [Setup Guide](docs/setup.md)
- [GitLab CI](docs/gitlab.md)

## 🤝 Contributing

1. Fork the repo
2. Create a feature branch
3. Run tests: `npm test`
4. Build: `npm run build`
5. Submit a PR

## 📄 License

MIT — see [LICENSE](LICENSE)
