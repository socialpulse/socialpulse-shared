import { useState } from 'react';
import { createRoot } from 'react-dom/client';
import { TransliterationEditor } from '../src/TransliterationEditor';
import { listLineageMembers } from '../src/lineage-member-names';
import './demo.css';
const samples = [{ id: 'demo-1', display_name: 'വിനോദ്' }, { id: 'demo-2', display_name: 'Anna' }];
function Demo() {
  const [nativeName, setNativeName] = useState('');
  const [language, setLanguage] = useState('ml');
  const [query, setQuery] = useState('');
  const [submitted, setSubmitted] = useState('');
  return <main><h1>IFT transliteration</h1>
    <TransliterationEditor onInsert={(text, code) => { setNativeName(text); setLanguage(code); }} />
    <label>Accepted name<input lang={language} dir="auto" value={nativeName} onChange={event => setNativeName(event.target.value)} /></label>
    <h2>Name search example</h2>
    <form onSubmit={event => { event.preventDefault(); setSubmitted(query); }}>
      <label>Search names<input type="search" value={query} onChange={event => setQuery(event.target.value)} /></label><button type="submit">Go</button>
    </form>
    <ul>{listLineageMembers(samples, submitted).map(entry => <li key={entry.person.id}>{entry.person.display_name}{entry.english !== entry.person.display_name && entry.english ? ` — ${entry.english} (phonetic)` : ''}</li>)}</ul>
  </main>;
}
const root = document.getElementById('root');
if (root) createRoot(root).render(<Demo />);
