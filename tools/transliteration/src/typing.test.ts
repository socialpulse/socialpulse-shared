// @vitest-environment jsdom
import { describe, expect, it } from 'vitest';
import { convertTyping, eligibleTypingField, insertTyping } from './typing';

describe('local language typing', () => {
  it('converts Malayalam and Hindi without changing native text', () => {
    expect(convertTyping('namaste', 'hi')).toBe('नमस्ते');
    expect(convertTyping('namaste', 'ml')).toBe('നമസ്തേ');
    expect(convertTyping('അന്നമ്മ', 'ml')).toBe('അന്നമ്മ');
  });
  it('replaces only the selected text', () => {
    expect(insertTyping('Dear friend!', 'നമസ്തേ', 5, 11)).toEqual({ value: 'Dear നമസ്തേ!', cursor: 11 });
  });
  it('honours the input maximum length', () => {
    expect(insertTyping('abc', '12345', 3, 3, 5)).toEqual({ value: 'abc12', cursor: 5 });
  });
  it('excludes password, email, number and read-only fields', () => {
    for (const type of ['password', 'email', 'number', 'tel', 'url', 'date']) {
      const field = document.createElement('input'); field.type = type;
      expect(eligibleTypingField(field)).toBe(false);
    }
    const field = document.createElement('textarea'); field.readOnly = true;
    expect(eligibleTypingField(field)).toBe(false);
    field.readOnly = false; expect(eligibleTypingField(field)).toBe(true);
  });
});