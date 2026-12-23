# Social Pulse shared data

Public, reviewed data that every Social Pulse network site may read and reuse.

## Read from any site

No GitHub sign-in or key is needed for public reads.

- Dataset index: https://raw.githubusercontent.com/socialpulse/socialpulse-shared/main/index.json
- Repository: https://github.com/socialpulse/socialpulse-shared
- Each dataset lives under `datasets/<dataset-id>/` and has its own `metadata.json` and records file.

Sites must validate downloaded data, preserve source attribution, and handle a missing or changed feed honestly. A site must not treat presence here as editorial approval for content its own rules require it to hold.

## Add or correct data

1. Fork this repository and create a branch.
2. Add or change one dataset under `datasets/`, following `datasets/README.md`.
3. Update `index.json` when adding, removing, or changing a dataset's record file.
4. Open a pull request. Explain the source, verification, and intended site use.
5. Wait for repository-owner review. Nothing is shared from `main` until the proposal is approved and merged.

Direct pushes to `main` are not the contribution path. Site-specific private drafts and unreviewed imports do not belong here.

## Public means public

Never add API keys, account credentials, session tokens, private settings, signed storage links, personal contact details, private member records, health records, or unpublished drafts. Do not add copied articles, images, or datasets unless reuse permission is recorded.

This repository holds data and documentation only. It is not a replacement for any site's CMS, database, authentication, or moderation.

The private `socialpulse-projects` library remains separate for credential-free handovers that are not intended for public reading; credentials belong in approved secret settings, not in either repository.
