# returnjar

## Preview deployments

The site is configured as a Cloudflare Pages static asset project in `wrangler.jsonc`, with `public/` as the output directory. When this repository is connected to Cloudflare Pages through its Git integration, pull requests should receive Cloudflare preview deployments automatically. Keep the production branch set to `main` and use the PR's generated preview URL for manual review before merging.

This repository's GitHub Actions checks validate the static files and run Playwright tests against a local copy of the same `public/` output. They do not deploy to Cloudflare. Cloudflare preview URLs and production deployment status must be confirmed in the Cloudflare Pages dashboard; do not treat a passing GitHub check as proof of a successful deployment.
