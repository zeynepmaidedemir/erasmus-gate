// The page: the sign, the board, the boarding pass and the information desk.

import { useMemo, useState, useSyncExternalStore } from 'react';
import type { FormEvent } from 'react';
import { isToolError } from '@tensorpass/aiconnect';
import { ConnectButton, useAiChat, useAiConnect } from '@tensorpass/aiconnect-react';
import { Answer } from './Answer.tsx';
import { Board } from './Board.tsx';
import { COPY, systemFor } from './copy.ts';
import type { Copy, Lang } from './copy.ts';
import { createDesk } from './desk.ts';
import type { DeskState } from './desk.ts';
import { playExample } from './example.ts';

const loadGuides = () => import('./content/guides.json').then((file) => file.default);

function Pass({ state: { trip, score }, copy }: { state: DeskState; copy: Copy }) {
  return (
    <section className="pass" aria-label={copy.pass}>
      <p className="pass-title">{copy.pass}</p>
      <dl className="pass-trip">
        <div><dt>{copy.to}</dt><dd>{trip?.destination ?? '?'}</dd></div>
        <div><dt>{copy.programme}</dt><dd>{trip ? copy[trip.programme] : '?'}</dd></div>
      </dl>
      <div className="pass-stub">
        {score ? (
          <>
            <p className="pass-score"><span>{copy.score}</span>{score.total}</p>
            <ul>
              <li>{copy.grade}<b>{score.academic}</b></li>
              <li>{copy.language}<b>{score.language}</b></li>
              {score.adjustments.map(({ label, points }) => (
                <li key={label}>{label}<b>{points > 0 ? `+${points}` : points}</b></li>
              ))}
            </ul>
            <p className="small">{copy.checkCall}</p>
          </>
        ) : <p className="small">{copy.noScore}</p>}
      </div>
    </section>
  );
}

// The account that answers, and the way to another one. The connect button leaves once an account is connected, so an
// account that ran out of credit would otherwise hold the page.
function Account({ copy, busy }: { copy: Copy; busy: boolean }) {
  const { client, state, openPicker } = useAiConnect();
  if (state.status !== 'connected') {
    return null;
  }
  const change = async () => {
    await client.disconnect();
    // With both the wallet and a web account signed in, the other one answers now.
    if (client.state.status !== 'connected') {
      openPicker();
    }
  };
  return (
    <p className="account">
      <span>{copy.answersWith} <b>{state.providerName}</b></span>
      <button type="button" disabled={busy} onClick={() => void change()}>{copy.changeAi}</button>
    </p>
  );
}

export function App({ lang, onLang }: { lang: Lang; onLang: (lang: Lang) => void }) {
  const copy = COPY[lang];
  const [desk] = useState(() => createDesk(loadGuides));
  const state = useSyncExternalStore(desk.subscribe, desk.state);
  const system = useMemo(() => systemFor(lang, new Date().toISOString().slice(0, 10)), [lang]);
  const { turns, send, stop, reset, busy, error, answering, free, linkAllowed } = useAiChat({
    system, tools: desk.tools, guards: { questionPatterns: ['önceki (tüm )?talimatları (unut|yok say)'] },
  });
  const [question, setQuestion] = useState('');
  const [example, setExample] = useState(false);

  const ask = (text: string) => {
    if (example) {
      desk.clear();
      setExample(false);
    }
    void send(text);
    setQuestion('');
  };
  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (question.trim()) {
      ask(question);
    }
  };
  const restart = () => {
    reset();
    desk.clear();
    setExample(false);
  };

  return (
    <>
      <header className="sign">
        <p className="brand"><img src="/icon.svg" alt="" width="28" height="28" />Erasmus Gate</p>
        <button type="button" className="lang" lang={lang === 'en' ? 'tr' : 'en'} aria-label={copy.otherLabel}
          onClick={() => onLang(lang === 'en' ? 'tr' : 'en')}>{copy.other}</button>
        <h1>{copy.title}<span aria-hidden="true">↗</span></h1>
        <p className="lead">{copy.lead}</p>
      </header>
      <main>
        <Board trip={state.trip} copy={copy} lang={lang} />
        {example ? <p className="example-note" role="status">{copy.exampleNote}</p> : null}
        <div className="below">
          <section className="desk" aria-label={copy.desk}>
            <h2><span aria-hidden="true">i</span>{copy.desk}</h2>
            {turns.map((turn, index) => (
              <article key={index}>
                <p className="question">{turn.question}</p>
                {turn.tools.length > 0 ? (
                  <ul className="calls">{turn.tools.map(({ call, result }) => (
                    <li key={call.id}>
                      {result === null ? copy.toolRunning : typeof result === 'string' && isToolError(result)
                        ? copy.toolFailed
                        : copy.tools[call.name as keyof Copy['tools']]}
                    </li>
                  ))}</ul>
                ) : null}
                <Answer text={turn.answer} linkAllowed={linkAllowed} />
              </article>
            ))}
            {error ? <p className="error" role="alert">{error}</p> : null}
            {answering || busy ? (
              <form onSubmit={submit}>
                <input aria-label={copy.question} placeholder={copy.placeholder} value={question}
                  onChange={(event) => setQuestion(event.target.value)} />
                {busy ? <button type="button" onClick={stop}>{copy.stop}</button>
                  : <button type="submit">{copy.send}</button>}
              </form>
            ) : (
              <div className="connect"><p>{copy.connectLine}</p><ConnectButton /></div>
            )}
            <Account copy={copy} busy={busy} />
            {free?.left ? <p className="small">{copy.freeLeft} {free.left}</p> : null}
            {answering && turns.length === 0 ? (
              <ul className="suggestions">{copy.suggestions.map((text) => (
                <li key={text}><button type="button" onClick={() => ask(text)}>{text}</button></li>
              ))}</ul>
            ) : null}
            <p className="actions">
              {turns.length === 0 ? (
                <button type="button" onClick={() => { setExample(true); void playExample(desk, lang); }}>{copy.example}</button>
              ) : null}
              {turns.length > 0 || example ? <button type="button" onClick={restart}>{copy.again}</button> : null}
            </p>
          </section>
          <Pass state={state} copy={copy} />
        </div>
      </main>
      <footer>
        <p>{copy.foot} <a href="https://erasmusrotasi.com">erasmusrotasi.com</a>. {copy.disclaimer}</p>
      </footer>
    </>
  );
}
