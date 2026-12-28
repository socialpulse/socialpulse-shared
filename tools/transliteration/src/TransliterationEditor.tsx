import { useState } from 'react';
import { convertTyping, typingLanguages } from './typing';

/** Explicit, browser-local insertion. No automatic change to the host field. */
export function TransliterationEditor({ initialLanguage = 'ml', onInsert }: {
  initialLanguage?: string;
  onInsert: (text: string, language: string) => void;
}) {
  const [language, setLanguage] = useState(initialLanguage);
  const [roman, setRoman] = useState('');
  const [preview, setPreview] = useState('');
  const [status, setStatus] = useState('');
  function update(text: string, code: string) {
    setRoman(text); setPreview(convertTyping(text, code)); setStatus('');
  }
  return <section data-typing-helper className="ift-transliteration">
    <label>Language<select value={language} onChange={event => {
      setLanguage(event.target.value); update(roman, event.target.value);
    }}>{typingLanguages.map(([code, label]) => <option key={code} value={code}>{label}</option>)}</select></label>
    <label>English-letter typing<textarea value={roman} onChange={event => update(event.target.value, language)} /></label>
    <label>Review spelling<textarea lang={language} dir={language === 'ur' ? 'rtl' : 'auto'} value={preview} onChange={event => {
      setPreview(event.target.value); setStatus('');
    }} /></label>
    <div className="ift-actions">
      <button type="button" disabled={!preview} onClick={async () => {
        try { await navigator.clipboard.writeText(preview); setStatus('Copied'); }
        catch { setStatus('Copy unavailable; select and copy the preview manually.'); }
      }}>Copy</button>
      <button type="button" disabled={!preview} onClick={() => {
        onInsert(preview, language); setStatus('Inserted');
      }}>Insert</button>
    </div><p role="status">{status}</p>
  </section>;
}
