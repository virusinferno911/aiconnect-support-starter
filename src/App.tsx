import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { ConnectButton, useAiChat, useAiConnect } from '@tensorpass/aiconnect-react';
import { siteKey } from './client.ts';
import { connectionSummary, failureDetails } from './supportMessages.ts';
import { supportTools } from './supportTools.ts';

const SYSTEM = [
  'You are the support assistant for a small online store.',
  'Use search_help_articles before answering questions about orders, refunds or accounts.',
  'If no article matches, say so and suggest contacting a person.',
  'Answer in the visitor\'s language and keep answers short.',
].join(' ');

function ConnectionCard() {
  const { state } = useAiConnect();

  return (
    <section className="card" aria-labelledby="connection-heading">
      <div className="row">
        <h2 id="connection-heading">1. Connect your AI</h2>
        <span className={`badge badge-${state.status}`}>{state.status}</span>
      </div>
      <p>{connectionSummary(state)}</p>
      {state.status !== 'connected' ? <ConnectButton /> : null}
      {!siteKey ? (
        <p className="note">
          No site key is configured. The chat still works with AI Wallet or OpenRouter. Add{' '}
          <code>VITE_TENSORPASS_SITE_KEY</code> to <code>.env.local</code> to turn on free answers and
          TensorPass sign in.
        </p>
      ) : null}
    </section>
  );
}

function Chat() {
  const {
    turns, send, stop, busy, error, failure, answering, free, dropFailedTurn, reset,
  } = useAiChat({ system: SYSTEM, tools: supportTools });
  const [question, setQuestion] = useState('');

  // The visitor sees the friendly `error`; the console keeps the original error for support.
  useEffect(() => {
    if (failure) {
      console.error('[support-starter] answer failed', failure.cause);
    }
  }, [failure]);

  const ask = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmed = question.trim();
    if (!trimmed) {
      return;
    }
    void send(trimmed);
    setQuestion('');
  };

  const details = failureDetails(failure);

  return (
    <section className="card" aria-labelledby="chat-heading">
      <div className="row">
        <h2 id="chat-heading">2. Ask a support question</h2>
        {turns.length > 0 ? (
          <button type="button" className="link-button" onClick={reset}>
            New chat
          </button>
        ) : null}
      </div>

      <div className="turns" aria-live="polite">
        {turns.length === 0 ? (
          <p className="muted">
            Try &quot;How do I reset my password?&quot; or &quot;What is your refund policy?&quot;
          </p>
        ) : null}
        {turns.map((turn, index) => {
          const isLatest = index === turns.length - 1;
          return (
            <article key={index} className="turn">
              <p className="question"><strong>You:</strong> {turn.question}</p>
              {turn.tools.length > 0 ? (
                <p className="tools">
                  Tool called: {turn.tools.map(({ call }) => call.name).join(', ')}
                </p>
              ) : null}
              <p className="answer" aria-busy={busy && isLatest}>
                {turn.answer || (busy && isLatest ? 'Thinking...' : '')}
              </p>
              {turn.failed ? (
                <p className="muted">This answer did not finish. Ask again or start a new chat.</p>
              ) : null}
            </article>
          );
        })}
      </div>

      {error ? (
        <div className="alert" role="alert">
          <p>{error}</p>
          {details.code || details.message ? (
            <details>
              <summary>Technical details for support</summary>
              {details.code ? <p>Code: <code>{details.code}</code></p> : null}
              {details.message ? <p><code>{details.message}</code></p> : null}
            </details>
          ) : null}
          <button type="button" className="link-button" onClick={dropFailedTurn}>
            Dismiss failed turn
          </button>
        </div>
      ) : null}

      {free?.left ? (
        <p className="note" role="status">Free answers left on this site: {free.left}</p>
      ) : null}

      {answering ? (
        <form className="composer" onSubmit={ask}>
          <input
            aria-label="Your question"
            placeholder="Ask a support question"
            value={question}
            disabled={busy}
            onChange={(event) => setQuestion(event.target.value)}
          />
          {busy ? (
            <button type="button" onClick={stop}>Stop</button>
          ) : (
            <button type="submit" disabled={!question.trim()}>Send</button>
          )}
        </form>
      ) : (
        <p className="muted">
          Connect an AI account above, or sign in with OpenRouter or TensorPass, to ask a question.
        </p>
      )}
    </section>
  );
}

export function App() {
  return (
    <main>
      <header>
        <p className="eyebrow">AI Connect support starter</p>
        <h1>Support chat on the visitor&apos;s own AI account</h1>
        <p className="muted">
          No provider key and no per-answer bill. The visitor connects ChatGPT, Claude, Gemini,
          OpenRouter or TensorPass, and the chat calls one read-only help tool.
        </p>
      </header>
      <ConnectionCard />
      <Chat />
    </main>
  );
}
