# k6 Petstore Performance Tests

Performance tests for Petstore API using k6.

## Tech Stack

- k6 v1.7.1
- k6-reporter (HTML report)
- GitHub Actions CI/CD

## Project Structure

- `.github/workflows/k6.yml` - CI pipeline
- `tests/petstore.test.js` - performance test scenarios
- `data/pets.json` - test dataset (unique pet per VU)
- `reports/` - HTML reports (local only, gitignored)

## Load Profile

| Stage | Duration | Users |
|---|---|---|
| Ramp up | 10s | 0 -> 5 |
| Hold | 30s | 5 |
| Ramp down | 10s | 5 -> 0 |

## Thresholds

- p(95) response time < 2000ms
- Error rate < 5%

## How to Run

```bash
k6 run tests/petstore.test.js
```

## CI/CD

Tests run manually via GitHub Actions - go to Actions tab and click "Run workflow".

Secrets `BASE_URL` and `API_KEY` are passed via GitHub Secrets.

HTML report is saved as an artifact and available for download from the Actions tab.
