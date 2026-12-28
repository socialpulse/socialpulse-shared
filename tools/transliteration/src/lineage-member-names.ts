import Sanscript from '@indic-transliteration/sanscript';
import { normalizeNameSearch } from './name-search-normalization';

export type LineageMemberName = {
  id: string;
  display_name: string;
  native_name?: string | null;
  language_names?: Record<string, string> | undefined;
  other_names?: string[] | undefined;
};

const scripts: readonly [RegExp, string][] = [
  [/\p{Script=Malayalam}/u, 'malayalam'],
  [/\p{Script=Devanagari}/u, 'devanagari'],
  [/\p{Script=Tamil}/u, 'tamil'],
  [/\p{Script=Telugu}/u, 'telugu'],
  [/\p{Script=Kannada}/u, 'kannada'],
  [/\p{Script=Bengali}/u, 'bengali'],
  [/\p{Script=Gujarati}/u, 'gujarati'],
  [/\p{Script=Gurmukhi}/u, 'gurmukhi'],
  [/\p{Script=Oriya}/u, 'oriya'],
];

function normalise(value: string) {
  return normalizeNameSearch(value);
}

function phoneticName(value: string) {
  const script = scripts.find(([pattern]) => pattern.test(value))?.[1];
  if (!script) return '';
  // Browser-local, read-only pronunciation aid; never a verified English name.
  const chilluBase: Record<string, string> = { 'ൺ': 'ണ്', 'ൻ': 'ന്', 'ർ': 'ര്', 'ൽ': 'ല്', 'ൾ': 'ള്', 'ൿ': 'ക്' };
  const source = script === 'malayalam' ? normalizeNameSearch(value).replace(/[ൺൻർൽൾൿ]/g, letter => chilluBase[letter] ?? letter) : value.normalize('NFC');
  return Sanscript.t(source, script, 'iast').normalize('NFKD').replace(/\p{M}/gu, '').replace(/\b[a-z]/g, letter => letter.toUpperCase());
}

export function lineageNameDetails(person: LineageMemberName) {
  const names = [...new Set([person.display_name, person.native_name ?? '', ...Object.values(person.language_names ?? {})].map(name => name.trim()).filter(Boolean))];
  const savedEnglish = person.language_names?.['en']?.trim() || names.find(name => /\p{Script=Latin}/u.test(name) && !scripts.some(([pattern]) => pattern.test(name))) || '';
  const phonetic = [...new Set(names.map(phoneticName).filter(Boolean))];
  const english = savedEnglish || phonetic[0] || '';
  return {
    names,
    english,
    isPhonetic: !savedEnglish && !!english,
    sortName: english || person.display_name,
    searchText: normalise([...names, ...phonetic, ...(person.other_names ?? [])].join(' ')),
  };
}

export function listLineageMembers<T extends LineageMemberName>(people: readonly T[], query: string) {
  const words = normalise(query).split(' ').filter(Boolean);
  return people.map(person => ({ person, ...lineageNameDetails(person) }))
    .filter(entry => words.every(word => entry.searchText.includes(word)))
    .sort((a, b) => a.sortName.localeCompare(b.sortName, 'en', { sensitivity: 'base', numeric: true }) || a.person.id.localeCompare(b.person.id));
}