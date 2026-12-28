# IFT transliteration handout

Portable code from IndianFamilyTree, prepared 24 November 2026.

## What is included

- English-letter phonetic typing into Malayalam and other supported scripts.
- Editable preview, Copy and explicit Insert controls in a small React component.
- Original field-eligibility and selection-insertion utilities.
- Original-script/English phonetic name display, alphabetical lists and partial-word search.
- Original unit tests and a working example using fictional names only.

**Transliteration is not translation.** It converts spelling/sounds, not meaning. English name suggestions are pronunciation aids, not verified identities. Always let people review them and preserve the original spelling.

## Quick start: try the example

Install Node.js 22 LTS (22.12 or newer) and npm. Extract the ZIP, open a terminal inside `ift-transliteration`, then run:

```sh
npm install
npm test
npm run dev
```

Open the local address printed by Vite. Type `namaste` with Malayalam selected; the preview is `നമസ്തേ`. Edit it if necessary, click Insert and check Accepted name. For the search example, enter `vin`, click Go and find the Malayalam sample. An empty search shows the complete sample list.

The example is only a development/test page. Do not replace an existing site's framework or routes with it.

## Install into an existing React / TanStack site

1. Install the core dependency in the destination project:

```sh
npm install @indic-transliteration/sanscript@1.3.3
# Or, if that site uses Bun:
bun add @indic-transliteration/sanscript@1.3.3
```

2. Copy the five non-test files from `src/` into one folder, such as `src/lib/transliteration/`: `typing.ts`, `discussion-input.ts`, `lineage-member-names.ts`, `name-search-normalization.ts`, `TransliterationEditor.tsx`. Keep them together so their relative imports resolve. Do not replace the site's package.json, routes or root layout.
3. Place the editor beside an existing name or text field:

```tsx
import { useState } from 'react';
import { TransliterationEditor } from './lib/transliteration/TransliterationEditor';

export function NameField() {
  const [name, setName] = useState('');
  const [language, setLanguage] = useState('ml');
  return <>
    <label>Name<input lang={language} dir="auto" value={name}
      onChange={event => setName(event.target.value)} /></label>
    <TransliterationEditor initialLanguage={language}
      onInsert={(text, code) => { setName(text); setLanguage(code); }} />
  </>;
}
```

Adjust the import to where you put the folder. For an existing controlled form, call that form's field setter in `onInsert` instead of creating a second name field. The callback replaces the sample field only when Insert is clicked; it does not save records.

4. Style the adapter using the destination site's tokens and Button component. The example CSS is optional, demo-only styling; do not import it globally into an existing site. The adapter intentionally has no shadcn, router, account, server or site-specific imports.
5. Continue using the destination site's existing authenticated save and permission checks. Nothing in this ZIP creates people, establishes relationships, shares private data or publishes records.

## Non-React sites

The four core utilities are plain TypeScript, independent of React. Import `convertTyping` into the site's existing build and bind it to an editable preview. Use an explicit user action to put that preview into the destination field. Compile TypeScript and bundle Sanscript through that site's existing toolchain; a raw .ts file cannot be loaded directly by a normal HTML page. No database or server installation is required.

```ts
import { convertTyping, insertTyping } from './transliteration/typing';
const preview = convertTyping('namaste', 'ml');
const insertion = insertTyping('Dear friend!', preview, 5, 11, 100);
// insertion.value is the new text; insertion.cursor is the caret position.
```

## Add English-name discovery without changing saved names

```ts
import { lineageNameDetails, listLineageMembers }
  from './transliteration/lineage-member-names';

const details = lineageNameDetails({ id: 'example', display_name: 'വിനോദ്' });
// details.english: a phonetic aid; details.isPhonetic tells you it is not verified.
const matches = listLineageMembers(authorisedPeople, 'vin');
// Empty query returns every supplied person alphabetically; all query words
// must match somewhere in original names, saved English, phonetic aids or tags.
```

Supply only records the current visitor may access. These utilities cannot fetch other families or check permissions. Saved `language_names.en` is preferred to generated spelling; `other_names` are searchable. Matching does not merge duplicate names or infer kinship. Complete lists require the host site to load every authorised page first. There is no fuzzy ranking or family-specific spelling-alias rule in this portable core.

## Language support and limitations

Typing supports Malayalam, Hindi, Tamil, Telugu, Kannada, Bengali, Assamese, Gujarati, Punjabi, Odia, Marathi, Konkani (Devanagari), Nepali, Sanskrit, Urdu and Sinhala; English passes through. Use ITRANS spellings, including case-sensitive distinctions such as long vowels. Phonetic output is approximate and may require manual correction, especially names and Urdu.

Automatic English-name detection covers Malayalam, Devanagari, Tamil, Telugu, Kannada, Bengali, Gujarati, Gurmukhi and Odia scripts. Unsupported scripts keep their original name and can use an explicitly saved English spelling. Malayalam chillu variants and invisible joiners are normalised for search only.

The discussion helper deliberately leaves Urdu untouched for native-keyboard entry, unlike the typing pad. These are the source site's existing behaviours, not a promise that every helper converts every language.

## Privacy and integration safeguards

- Conversion and name search are browser-local. No keys, accounts, private names, database exports or network services are included.
- The original site's Google Input Tools word-suggestion server is **not included**. This portable editor uses local conversion only and sends no text to Google.
- Voice recognition, AI sentence translation and site-wide interface translation are **not included**; those are separate systems and may use external services.
- Keep one native-name field and one language selector. Keep verified English spelling separately when the host site already supports it.
- Never rewrite source records automatically. Preview and explicit acceptance must come before the existing save action.
- The `eligibleTypingField` utility must only be called in the browser. It excludes sensitive, numeric, read-only and helper fields. If adding a floating focus helper, mount it inside active dialogs, respect IME composition, and use the form's own setter for controlled React inputs.
- `insertTyping` obeys HTML-style UTF-16 maxlength, not grapheme counts. Validate inputs and permissions on the destination site as before.

## Testing and maintenance

`npm test` runs the copied core tests: Malayalam/Hindi conversion, native-text preservation, selected-text insertion, length limits, sensitive-field exclusion, bilingual partial search, saved-English preference, same-name separation and complete lists of 1,205 people. Also manually test the destination form on phone and desktop, saving and reloading through its normal permissions.

The demo and adapter use React 19. Existing React sites should keep their own supported React version; do not install a second React copy. The core is independent of React. Keep Sanscript pinned to the tested version until retesting any upgrade. For rollback, remove the editor/imports; no database rollback is necessary.

## File map and licensing

- `src/typing.ts`, `discussion-input.ts`, `lineage-member-names.ts`, `name-search-normalization.ts`: copied portable source utilities.
- `src/TransliterationEditor.tsx`: local-only adaptation of the site's editable typing workflow.
- `src/*.test.ts`: copied regression tests.
- `examples/`: runnable demonstration; not a production website replacement.
- `licenses/Sanscript-MIT.txt`: upstream licence notice. Sanscript is MIT licensed, copyright learnsanskrit.org; preserve its notice when redistributing bundled copies.

The handout contains project-authored source supplied for the owner's reuse across their sites. No new public/open-source licence is asserted for project-authored code; third-party terms remain separate. Installation downloads dependencies from the package registry. Those dependencies and generated build output are not bundled in the ZIP.
