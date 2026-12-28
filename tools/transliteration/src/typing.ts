import Sanscript from '@indic-transliteration/sanscript';

export const typingLanguages = [
  ['ml', 'Malayalam', 'malayalam'], ['hi', 'Hindi', 'devanagari'],
  ['ta', 'Tamil', 'tamil'], ['te', 'Telugu', 'telugu'], ['kn', 'Kannada', 'kannada'],
  ['bn', 'Bengali', 'bengali'], ['as', 'Assamese', 'assamese'],
  ['gu', 'Gujarati', 'gujarati'], ['pa', 'Punjabi', 'gurmukhi'], ['or', 'Odia', 'oriya'],
  ['mr', 'Marathi', 'devanagari'], ['kok', 'Konkani', 'devanagari'],
  ['ne', 'Nepali', 'devanagari'], ['sa', 'Sanskrit', 'devanagari'],
  ['ur', 'Urdu', 'urdu'], ['si', 'Sinhala', 'sinhala'], ['en', 'English', ''],
] as const;

export function convertTyping(text: string, language: string): string {
  const scheme = typingLanguages.find(([code]) => code === language)?.[2];
  return scheme ? Sanscript.t(text, 'itrans', scheme) : text;
}

export function insertTyping(value: string, text: string, start: number, end: number, maxLength = -1) {
  const before = value.slice(0, start), after = value.slice(end);
  const available = maxLength < 0 ? text.length : Math.max(0, maxLength - before.length - after.length);
  const inserted = text.slice(0, available);
  return { value: before + inserted + after, cursor: before.length + inserted.length };
}

export function eligibleTypingField(element: Element | null): element is HTMLInputElement | HTMLTextAreaElement {
  if (!(element instanceof HTMLInputElement || element instanceof HTMLTextAreaElement)) return false;
  if (element.disabled || element.readOnly || element.closest('[data-typing-helper]')) return false;
  if (element instanceof HTMLInputElement && !['text', 'search'].includes(element.type)) return false;
  return !['numeric', 'decimal', 'tel', 'email', 'url'].includes(element.inputMode)
    && !['username', 'one-time-code', 'current-password', 'new-password', 'email', 'tel', 'url', 'cc-name'].includes(element.autocomplete)
    && !/^(?:email|phone|password|token|url|website)$/i.test(element.name);
}