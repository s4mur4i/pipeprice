# PipePrice for GitLab CI

## Overview

PipePrice supports GitLab CI pipelines with cost tracking for shared and private runners on GitLab.com.

## Setup

Add to your `.gitlab-ci.yml`:

```yaml
stages:
  - build
  - test
  - cost-report

build:
  stage: build
  script:
    - npm ci && npm run build

test:
  stage: test
  script:
    - npm test

cost-report:
  stage: cost-report
  when: always
  image: node:20-alpine
  script:
    - npx pipeprice-gitlab
  variables:
    GITLAB_TOKEN: $CI_JOB_TOKEN
    PIPEPRICE_PROJECT_ID: $CI_PROJECT_ID
    PIPEPRICE_PIPELINE_ID: $CI_PIPELINE_ID
```

## GitLab CI/CD Pricing

GitLab.com shared runners use compute minutes:

| Runner | Cost/min (approx) |
|--------|-------------------|
| Linux (small) | $0.008 |
| Linux (medium) | $0.016 |
| Linux (large) | $0.032 |
| Windows | $0.016 |
| macOS (M1) | $0.064 |

## Configuration

Environment variables:

| Variable | Description | Required |
|----------|-------------|----------|
| `GITLAB_TOKEN` | GitLab API token | Yes |
| `PIPEPRICE_PROJECT_ID` | GitLab project ID | Yes |
| `PIPEPRICE_PIPELINE_ID` | Pipeline ID to analyze | Yes |
| `PIPEPRICE_SELF_HOSTED_RATE` | Rate for private runners | No |
| `PIPEPRICE_COMMENT_ON_MR` | Post comment on MR | No (default: true) |

## MR Comments

PipePrice will automatically comment on merge requests with a cost breakdown, similar to the GitHub PR comment.

## Coming Soon

- Full GitLab CI component (`gitlab/`)
- Badge support via GitLab Pages
- Cost history via GitLab artifacts
