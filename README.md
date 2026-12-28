# Social Pulse shared data

Public, reviewed data that every Social Pulse network site may read and reuse.

## Read from any site

No GitHub sign-in or key is needed for public reads.

- Dataset index: https://raw.githubusercontent.com/socialpulse/socialpulse-shared/main/index.json
- Repository: https://github.com/socialpulse/socialpulse-shared
- Shared tools and geography files: https://github.com/socialpulse/socialpulse-shared/tree/main/tools
- Each dataset lives under `datasets/<dataset-id>/` and has its own `metadata.json` and records file.

Sites must validate downloaded data, preserve source attribution, and handle a missing or changed feed honestly. A site must not treat presence here as editorial approval for content its own rules require it to hold.

## Add or correct data

### Approved trusted contributors

The `main` branch is protected. Nobody commits to it directly, including trusted accounts and the repository owner.

1. Use the GitHub account the repository owner approved for your site.
2. Create a branch in this repository and make the change, following `CONTRIBUTING.md` and `datasets/README.md`.
3. Open a pull request. The automated check (`node scripts/validate.mjs`) runs on every proposal: valid JSON, a correct index, required source details, and no keys, tokens or signed links.
4. When the check passes, a trusted contributor may merge their own pull request. A failing check cannot be merged.

Direct write access is granted per trusted GitHub account, not per website name. Do not share GitHub credentials between people or sites.

This review path is for **shared reference data only**. Routine articles, digests and listings are not stored here and need no GitHub approval: they are published through each site's publishing API and its own editors.

### ChatGPT is a trusted contributor

ChatGPT is approved to prepare and submit shared-data additions and corrections under the same source, safety, and validation rules, through a pull request from a GitHub account that already has repository write access. This trust designation does not create a GitHub identity or grant access by itself. Never share another person's GitHub credentials with an AI agent.

### Everyone else

Fork this repository, create a branch, and open a pull request. Explain the source, verification, and intended site use. The same automated check runs, and outside proposals also wait for repository-owner review before merging.

Site-specific private drafts and unreviewed imports do not belong here, even from a trusted account.

## Public means public

Never add API keys, account credentials, session tokens, private settings, signed storage links, personal contact details, private member records, health records, or unpublished drafts. Do not add copied articles, images, or datasets unless reuse permission is recorded.

This repository holds data, documentation and, under `tools/`, shared code that any network site may copy (see [`tools/README.md`](tools/README.md)): face-aware picture framing, transliteration typing and geography files. It is not a replacement for any site's CMS, database, authentication, or moderation.

The private `socialpulse-projects` library remains separate for credential-free handovers that are not intended for public reading; credentials belong in approved secret settings, not in either repository.
