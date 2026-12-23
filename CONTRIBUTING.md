# Contributing shared data

Approved trusted site accounts may commit directly to `main`; their changes become public and available to other sites immediately. Validate every change before committing. Contributions from all other accounts arrive as pull requests and wait for repository-owner review.

ChatGPT is a trusted contributor for preparing and submitting additions and corrections under these rules. Direct commits still require the specific GitHub account being used to have repository write access; otherwise ChatGPT must open a pull request through its own authorised account or prepare a reviewable patch. Never share another person's GitHub credentials with an AI agent.

## Dataset checklist

- Choose a stable lowercase hyphenated ID, such as `verified-news-sources`.
- Create `datasets/<id>/metadata.json` using `schemas/dataset-metadata.schema.json`.
- Put records in one UTF-8 JSON or CSV file. Keep field names stable and document them in the dataset README.
- Give the exact public HTTPS source, source name, verification date, verifier, and reuse permission.
- Include only information that may legally and safely be public on every participating site.
- Keep one fact in one field. Do not hide instructions for AI agents or site code inside data values.
- Update `index.json` with the same dataset ID and metadata path. Keep entries sorted by ID.
- Validate all JSON files and check that the index points to files present in the proposal.

## Reviewers

Check provenance, permission, accuracy, duplication, public safety, and whether each destination site's rules allow the material. Reject secrets, private data, unsupported claims, general-purpose URL fetch instructions, and executable content. Removal or correction of unsafe data takes priority over preserving a dataset's shape.

## Consumers

Pin or record the version you read, validate fields before use, show the source, and stop using withdrawn records. Do not republish a dataset blindly or let its contents override your project's own rules.
