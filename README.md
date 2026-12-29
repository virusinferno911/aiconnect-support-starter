# AI Connect support starter

A small, working support chat built on [TensorPass AI Connect](https://github.com/tensorpass/aiconnect).
Visitors connect their own AI account (ChatGPT, Claude, Gemini, OpenRouter, TensorPass, and others) and
the chat answers on that account. The site needs no provider key and pays nothing per answer.

This starter is deliberately small. It shows four things a support team cares about:

1. **Connecting** a visitor's AI account, with a plain sentence for every connection state.
2. **Making a request** through `useAiChat`, including one read-only tool, `search_help_articles`.
3. **Handling common errors** cleanly: a friendly message for the visitor, technical details for support,
   a Stop button while an answer streams, and a way to dismiss a failed turn.
4. **Working without a server**: the help articles live in memory, so there is no MCP server to run.

> This is a community starter project, not an official TensorPass repository. AI Connect is open source
> under the Apache License 2.0.

## Requirements

- Node.js 22.18 or later (Node 26 is recommended; the project was built and tested on Node 26.15.1).
- A modern browser. To answer with the built-in wallet, install
  [AI Wallet](https://chromewebstore.google.com/detail/ai-wallet/gkmgamdkmlidbjfmheeghkcjdofdafge)
  or use the TensorPass app. Without it, you can sign in with OpenRouter or TensorPass in the connect window.
- Optional: a public TensorPass site key (`tpk_...`) to turn on free answers and TensorPass sign in.

## Quick start

```bash
npm install
cp .env.example .env.local   # optional: paste your site key here
npm run dev
```

Open <http://localhost:5180>.

1. Click **Connect your AI**.
2. In the connect window, pick AI Wallet (if installed), OpenRouter, or TensorPass (with a site key).
   With a site key and no account, you may also get free answers right away: 3 answers in 24 hours on
   this site.
3. Ask a question such as "How do I reset my password?" or "What is your refund policy?".
4. The chat calls `search_help_articles`, shows the tool name under the question, and streams the answer.

### Getting a site key (optional)

The site key is public and belongs in the page. Create one from your project folder:

```bash
npx @tensorpass/aiconnect site-key shop.example
```

The command opens TensorPass sign in in your browser and prints the key plus where it goes. On a machine
without a browser (SSH, a container, CI), add `--no-browser` and open the printed URL yourself.

Put the key in `.env.local`:

```bash
VITE_TENSORPASS_SITE_KEY=tpk_your_key_here
```

Vite reads `.env.local` when the dev server starts, so restart `npm run dev` after adding or changing it.
Without a key the app still works through AI Wallet or OpenRouter, and the screen shows a short note
saying the key is missing.

## What happens on screen

| Area | What it shows |
| --- | --- |
| Connection badge | The raw state from `AiConnect`: `checking`, `noWallet`, `disconnected`, `connecting`, `signingIn`, `connected` or `error`. |
| Connection sentence | A support-friendly line for that state, from `src/supportMessages.ts`. |
| Connect button | The SDK's own `ConnectButton`, which opens the connect window. |
| Chat area | Turns from `useAiChat`, with the tool name under each question and `Thinking...` while an answer streams. |
| Error banner | The visitor-facing `error` text, plus a collapsible "Technical details for support" block with the failure code and the original error message. The same error is logged to the browser console. |
| Free answers note | How many TensorPass free answers are left on this site, when a site key is set. |

## Project layout

| File | What it does |
| --- | --- |
| `src/client.ts` | Builds the one `AiConnect` client from `VITE_TENSORPASS_SITE_KEY`. |
| `src/main.tsx` | Wraps the app in `AiConnectProvider` and loads the SDK styles. |
| `src/App.tsx` | The connection card and the chat: `ConnectButton`, `useAiConnect` and `useAiChat`. |
| `src/supportTools.ts` | The in-memory help articles and the `search_help_articles` tool. |
| `src/supportMessages.ts` | Pure helpers that turn connection states and failures into readable text. |
| `src/supportMessages.test.ts` | Unit tests for those helpers. |

## Commands

| Command | What it does |
| --- | --- |
| `npm run dev` | Starts Vite on <http://localhost:5180>. |
| `npm run build` | Type-checks and writes the production build to `dist/`. |
| `npm run preview` | Serves the built app on <http://localhost:5180>. |
| `npm test` | Runs the unit tests with Node's built-in test runner. |

## Troubleshooting

| Symptom | Likely cause | What to do |
| --- | --- | --- |
| The page says "No site key is configured" or the console warns that the key is missing. | `VITE_TENSORPASS_SITE_KEY` is not set. | This is fine for local testing. To enable free answers and TensorPass sign in, copy `.env.example` to `.env.local`, add the key and restart `npm run dev`. |
| The connect window shows no wallets and only an install step. | AI Wallet is not installed in this browser. | Install AI Wallet and reload, or choose **Continue with OpenRouter** or **Continue with TensorPass** in the same window. TensorPass appears only when a site key is set. |
| Nothing opens when clicking Connect your AI, or sign in never finishes. | The popup was blocked, or it was closed before finishing. | Allow popups for `localhost:5180`, click Connect your AI again and finish the sign in in the popup. |
| The chat input is replaced by "Connect an AI account above". | No wallet or web account is connected, and no free answers are available (no key, or the free answers are used up or paused). | Click **Connect your AI** and pick an account. |
| The chat says the free answers are used up. | The site key is giving 3 free answers per 24 hours, or a signed-in TensorPass account without a plan used its 5 weekly answers. | Expected. Connect the visitor's own AI account to keep asking. |
| An answer fails and the red banner appears. | The provider, the account or the wallet refused the request. | Expand "Technical details for support" and note the code, for example `account_limit`, `account_signed_out`, `plan_inactive`, `wallet_locked`, `provider_down` or `site_daily_limit`. Fix the account in the wallet, click **Dismiss failed turn**, then ask again. The original error is also in the browser console. |
| `npm install`, `npm run build` or `npm test` fails with an engine or syntax error. | A Node.js version older than 22.18. | Run `node -v` and switch to Node.js 22.18 or later. The tests import `.ts` files directly, which Node only accepts from 22.18. |
| Port 5180 is already in use. | Another dev server is running. | Stop the other process or change `server.port` and `preview.port` in `vite.config.ts`. |

## Using a real MCP server

The in-memory tool keeps the starter to one process. When you have an MCP server, replace the tool object
in `src/App.tsx`:

```ts
import { McpToolSource } from '@tensorpass/aiconnect';

const tools = new McpToolSource('/api/mcp', 'Support');
// useAiChat({ system: SYSTEM, tools })
```

Leave `mcp` / `tools` out until an MCP server actually answers at that address, because every question
fails while the tools cannot be reached.

## Learn more

- [AI Connect README](https://github.com/tensorpass/aiconnect#readme)
- [Documentation](https://tensorpass.app/docs)
- [Failures the visitor reads](https://github.com/tensorpass/aiconnect#failures-the-visitor-reads)
- [Expose your site's tools over MCP](https://github.com/tensorpass/aiconnect#expose-your-sites-tools-over-mcp)
