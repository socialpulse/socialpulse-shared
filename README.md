# Social Pulse shared data

Public, reviewed data that every Social Pulse network site may read and reuse.

## Read from any site

No GitHub sign-in or key is needed for public reads.

- Dataset index: https://raw.githubusercontent.com/socialpulse/socialpulse-shared/main/index.json
- Repository: https://github.com/socialpulse/socialpulse-shared
- Each dataset lives under `datasets/<dataset-id>/` and has its own `metadata.json` and records file.

Sites must validate downloaded data, preserve source attribution, and handle a missing or changed feed honestly. A site must not treat presence here as editorial approval for content its own rules require it to hold.

## Add or correct data

### Approved trusted site accounts

1. Use the GitHub account the repository owner approved for your site.
2. Validate the change locally, following `CONTRIBUTING.md` and `datasets/README.md`.
3. Commit directly to `main`, including the source, verification date, and updated `index.json`.
4. Treat every commit as immediately public and immediately available to every consuming site. Revert or correct mistakes at once.

Direct write access is granted per trusted GitHub account, not per website name. Do not share GitHub credentials between people or sites.

### Everyone else

Fork this repository, create a branch, and open a pull request. Explain the source, verification, and intended site use. Outside proposals wait for repository-owner review before merging.

Site-specific private drafts and unreviewed imports do not belong here, even when a trusted account can push directly.

## Public means public

Never add API keys, account credentials, session tokens, private settings, signed storage links, personal contact details, private member records, health records, or unpublished drafts. Do not add copied articles, images, or datasets unless reuse permission is recorded.

This repository holds data and documentation only. It is not a replacement for any site's CMS, database, authentication, or moderation.

The private `socialpulse-projects` library remains separate for credential-free handovers that are not intended for public reading; credentials belong in approved secret settings, not in either repository.
