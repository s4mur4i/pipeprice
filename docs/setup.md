# PipePrice Setup Guide

## Prerequisites

- GitHub repository with Actions enabled
- Node.js 20+ (for development)

## Installation

### 1. Add to Your Workflow

Add PipePrice as the **last job** in your workflow. It must run after all other jobs complete so it can calculate their costs.

```yaml
name: CI

on: [push, pull_request]

jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - run: npm ci && npm test

  cost-report:
    needs: [build]
    if: always()
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: s4mur4i/pipeprice@v1
        with:
          github-token: ${{ secrets.GITHUB_TOKEN }}
```

### 2. Key Points

- **`if: always()`** — Ensures PipePrice runs even if previous jobs fail
- **`needs: [...]`** — List ALL jobs so PipePrice runs last
- **Permissions** — The default `GITHUB_TOKEN` works. For PR comments, ensure `pull-requests: write` permission.

### 3. Self-Hosted Runners

If you use self-hosted runners, set their cost rate:

```yaml
- uses: s4mur4i/pipeprice@v1
  with:
    github-token: ${{ secrets.GITHUB_TOKEN }}
    self-hosted-rate: '0.005'  # $0.005/min
```

### 4. Permissions

If your repo uses restricted permissions, add:

```yaml
permissions:
  actions: read
  pull-requests: write
```

## Outputs

| Output | Description |
|--------|-------------|
| `total-cost` | Total cost in USD (string) |
| `total-duration` | Total duration in seconds (string) |

Use in subsequent steps:
```yaml
- uses: s4mur4i/pipeprice@v1
  id: cost
  with:
    github-token: ${{ secrets.GITHUB_TOKEN }}
- run: echo "This run cost ${{ steps.cost.outputs.total-cost }}"
```
