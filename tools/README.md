# Shared tools for Social Pulse network sites

Code and reference files any network site may copy into its own project. Copy the files; do not load them from GitHub or from another site at run time. Nothing here holds keys, member data or private records.

| Folder | What it is | From |
|---|---|---|
| [`face-frame/`](face-frame/) | Positions a person's picture so the whole face and head show in a fixed frame. Runs in the visitor's browser, no outside service. | OurMemorials.net |
| [`share-image/`](share-image/) | Makes the 1200 × 630 sharing picture for Facebook and other link previews with the whole head kept, and carries the credit and licence over. Browser or server, no outside service. | SocialPulse.com |
| [`transliteration/`](transliteration/) | Typing in English letters into Malayalam and other Indian scripts, English phonetic name display and name search. | IndianFamilyTree |
| [`geography/`](geography/) | Place lists held by SocialPulse.com: WorldPulse directory, registry places outside the United States, India and United States place list, USAPulse locality list details. | SocialPulse.com |

## Shared pieces served by SocialPulse.com (load these as the handover says, do not copy)

- Location line: https://socialpulse.com/sp-location.js and `<sp-location-bar>`; lists from https://socialpulse.com/api/public/v1/location
- Share row: https://socialpulse.com/sp-share.js and `<sp-share-bar>`
- Shared picture library search: https://socialpulse.com/api/public/v1/media
- Member site standard: https://socialpulse.com/member-site-standard.md
- Each site's handover page: https://socialpulse.com/handover/<site>.md

## Adding a tool

Open a pull request that adds a folder under `tools/` with a README naming where the code came from, its licence and how to install it. The automated check refuses keys, tokens and signed links in every file.
