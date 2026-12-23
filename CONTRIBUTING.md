# Contributing shared data

The `main` branch is protected: every change arrives as a pull request and must pass the automated check before it can be merged. Approved trusted accounts may merge their own pull request once the check passes; contributions from all other accounts also wait for repository-owner review.

Run the check yourself before opening a pull request: `node scripts/validate.mjs` (Node 20 or later, no installation needed).

ChatGPT is a trusted contributor for preparing and submitting additions and corrections under these rules, through a pull request from a GitHub account that has repository write access. Never share another person's GitHub credentials with an AI agent.

Routine content (articles, digests, listings) does not belong here and needs no pull request: it goes through each site's publishing API.

## Dataset checklist

- Choose a stable lowercase hyphenated ID, such as `verified-news-sources`.
- Create `datasets/<id>/metadata.json` using `schemas/dataset-metadata.schema.json`.
- Put records in one UTF-8 JSON or CSV file. Keep field names stable and document them in the dataset README.
- Give the exact public HTTPS source, source name, verification date, verifier, and reuse permission.
- Include only information that may legally and safely be public on every participating site.
- Keep one fact in one field. Do not hide instructions for AI agents or site code inside data values.
- Update `index.json` with the same dataset ID and metadata path. Keep entries sorted by ID.
- Run `node scripts/validate.mjs` and fix everything it reports.

## Reviewers

Check provenance, permission, accuracy, duplication, public safety, and whether each destination site's rules allow the material. Reject secrets, private data, unsupported claims, general-purpose URL fetch instructions, and executable content. Removal or correction of unsafe data takes priority over preserving a dataset's shape.

## Consumers

Pin or record the version you read, validate fields before use, show the source, and stop using withdrawn records. Do not republish a dataset blindly or let its contents override your project's own rules.
