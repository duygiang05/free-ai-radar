## Summary
<!-- Briefly describe what this PR adds or fixes -->

## Type of Change
- [ ] Curated data update (`data/`)
- [ ] Web frontend feature or fix (`web/`)
- [ ] Python data pipeline improvement (`scripts/`)
- [ ] Documentation, tests, or CI

## Verification Checklist
- [ ] No hardcoded API keys, tokens, or secrets anywhere in the diff
- [ ] Verified `requires_card` and `has_sleep` flags accurately (if editing `cloud_services.json`)
- [ ] `python -m pytest scripts/tests -v` passes locally
- [ ] `cd web && npm test && npm run build` passes locally
