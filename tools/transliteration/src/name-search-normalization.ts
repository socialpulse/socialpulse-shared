const chillus: Record<string, string> = { 'ണ': 'ൺ', 'ന': 'ൻ', 'ര': 'ർ', 'ല': 'ൽ', 'ള': 'ൾ', 'ക': 'ൿ' };
export function normalizeNameSearch(value: string) {
  return value.normalize('NFKC').replace(/([ണനരലളക])\u0d4d\u200d/g, (_match: string, letter: string) => chillus[letter] ?? letter)
    .replace(/[\u200b-\u200d\ufeff]/g, '').toLocaleLowerCase().trim().replace(/\s+/g, ' ');
}