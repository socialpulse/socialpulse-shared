import { describe, expect, it } from 'vitest';
import { lineageNameDetails, listLineageMembers } from './lineage-member-names';

describe('Lineage member list', () => {
  it('lists every member alphabetically without requiring a search or limiting results', () => {
    const people = Array.from({ length: 1205 }, (_, index) => ({ id: String(index), display_name: `Member ${1205 - index}` }));
    const result = listLineageMembers(people, '');
    expect(result).toHaveLength(1205);
    expect(result[0]?.person.display_name).toBe('Member 1');
    expect(result[1204]?.person.display_name).toBe('Member 1205');
    expect(listLineageMembers(people, 'Member')).toHaveLength(1205);
  });
  it('searches Malayalam using browser-local English spelling without changing the source', () => {
    const person = { id: 'vinod', display_name: 'വിനോദ്', native_name: 'വിനോദ്' };
    expect(listLineageMembers([person], 'vin')[0]?.person.id).toBe('vinod');
    expect(listLineageMembers([person], 'വിനോദ്')[0]?.person.id).toBe('vinod');
    expect(lineageNameDetails(person).isPhonetic).toBe(true);
    expect(person.display_name).toBe('വിനോദ്');
  });
  it('prefers saved English spellings and searches every saved language', () => {
    const person = { id: 'joseph', display_name: 'ജോസഫ്', language_names: { en: 'Joseph', hi: 'जोसेफ' } };
    expect(lineageNameDetails(person).english).toBe('Joseph');
    expect(lineageNameDetails(person).isPhonetic).toBe(false);
    expect(listLineageMembers([person], 'joseph')[0]?.person.id).toBe('joseph');
    expect(listLineageMembers([person], 'जोसेफ')[0]?.person.id).toBe('joseph');
  });
  it('keeps same-name people separate and sorts by English spelling', () => {
    const people = [{ id: '2', display_name: 'വിനോദ്' }, { id: '1', display_name: 'Anna' }, { id: '3', display_name: 'Anna' }];
    expect(listLineageMembers(people, '').map(entry => entry.person.id)).toEqual(['1', '3', '2']);
    expect(listLineageMembers(people, 'aNnA').map(entry => entry.person.id)).toEqual(['1', '3']);
  });
  it('uses recorded English for unsupported scripts rather than inventing it', () => {
    const person = { id: 'urdu', display_name: 'علی', language_names: { en: 'Ali' } };
    expect(listLineageMembers([person], 'Ali')[0]?.person.id).toBe('urdu');
    expect(lineageNameDetails({ id: 'unknown', display_name: 'علی' }).english).toBe('');
  });
});