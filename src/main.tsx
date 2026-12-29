import { StrictMode, useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { AiConnect } from '@tensorpass/aiconnect';
import { AiConnectProvider } from '@tensorpass/aiconnect-react';
import '@fontsource/overpass/latin-400.css';
import '@fontsource/overpass/latin-ext-400.css';
import '@fontsource/overpass/latin-800.css';
import '@fontsource/overpass/latin-ext-800.css';
import '@fontsource/overpass-mono/latin-600.css';
import '@fontsource/overpass-mono/latin-ext-600.css';
import '@tensorpass/aiconnect-react/styles.css';
import './page.css';
import { App } from './App.tsx';
import type { Lang } from './copy.ts';
import { TURKISH } from './turkish.ts';

const client = new AiConnect({
  siteKey: (import.meta.env.VITE_TENSORPASS_SITE_KEY as string | undefined) || undefined,
  signInCallback: '/callback.html',
});

const LANG_KEY = 'erasmus-gate:lang';

function firstLang(): Lang {
  const asked = new URLSearchParams(location.search).get('lang') ?? localStorage.getItem(LANG_KEY) ?? navigator.language;
  return asked.startsWith('tr') ? 'tr' : 'en';
}

function Page() {
  const [lang, setLang] = useState(firstLang);
  useEffect(() => {
    document.documentElement.lang = lang;
    localStorage.setItem(LANG_KEY, lang);
  }, [lang]);
  return (
    <AiConnectProvider client={client} locale="en" {...(lang === 'tr' ? TURKISH : {})}>
      {/* A new language starts a new conversation, since the model's instructions name the language. */}
      <App key={lang} lang={lang} onLang={setLang} />
    </AiConnectProvider>
  );
}

createRoot(document.getElementById('root')!).render(<StrictMode><Page /></StrictMode>);
