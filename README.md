# AI Connect support starter

A working support chat built on [TensorPass AI Connect](https://github.com/tensorpass/aiconnect). A visitor connects their own AI account, asks a support question, and the answer streams on that account. The chat looks things up with one read-only tool before it answers.

This is a community project, not an official TensorPass repository. AI Connect is open source under the Apache License 2.0.

![The starter running locally](docs/preview.png)

## What is in here

- Connects a visitor's AI account through `@tensorpass/aiconnect` and `@tensorpass/aiconnect-react` 0.1.30: `AiConnectProvider`, `ConnectButton` and `useAiConnect`.
- Shows a plain sentence for every connection state (`checking`, `noWallet`, `disconnected`, `connecting`, `signingIn`, `connected`, `error`) from `src/supportMessages.ts`.
- Streams answers with `useAiChat`, calls `search_help_articles` once per question, shows the tool name under the question, and swaps Send for Stop while a reply is in flight.
- Shows the SDK's visitor-facing error text in a banner. Under it, a "Technical details for support" block holds the failure code and the original error message, and the same error goes to the browser console. A failed answer can be dismissed or the whole chat reset.
- Runs with no backend. The four help articles live in `src/supportTools.ts`, so there is no MCP server to start.
- Works without a site key. AI Wallet or OpenRouter handles the connection. Adding a public TensorPass site key turns on TensorPass sign in and the free-answer counter.
- Pins the SDK packages to 0.1.30, the version this code was built and tested against.

## Run it

Node.js 22.18 or later is required. `npm test` runs the TypeScript test files directly with Node.

```bash
npm install
cp .env.example .env.local   # optional: paste your site key here
npm run dev
```

Open <http://localhost:5180>.

Without a site key the console warns that `VITE_TENSORPASS_SITE_KEY` is missing and the page shows a short note. That is expected. The chat still works with AI Wallet or OpenRouter.

## Try it

1. Click **Connect your AI** and pick AI Wallet (if installed), OpenRouter, or TensorPass (with a site key).
2. Ask "How do I reset my password?". The chat calls `search_help_articles` and the answer mentions the 30 minute reset link.
3. Ask "What is your refund policy?". The answer should mention the 30 day return window and returns from Orders.
4. Click **Stop** while an answer is streaming. Then ask again or start a **New chat**.
5. To see the error banner, break the connection: lock the wallet, sign out of the provider account, or pick an account that is over its limit. The banner shows the visitor text, and **Technical details for support** shows the code and raw message.

The sample articles are in `src/supportTools.ts`:

| id | Answer |
| --- | --- |
| `reset-password` | Account → Sign in and security → Send reset link. The link expires in 30 minutes. |
| `track-order` | Orders → pick the order → copy the tracking number. Updates within 24 hours of shipping. |
| `refund-policy` | Unused items within 30 days, started from Orders, original packaging kept. |
| `contact-support` | Email support@example.com with the order number. |

## Getting a site key (optional)

A site key is public and belongs in the page. Create one from this folder:

```bash
npx @tensorpass/aiconnect site-key shop.example
```

The command opens TensorPass sign in in your browser, then prints the key and where to put it. On a machine without a browser (SSH, container, CI), add `--no-browser` and open the printed URL yourself.

Put the key in `.env.local`:

```bash
VITE_TENSORPASS_SITE_KEY=tpk_your_key_here
```

Vite reads `.env.local` when the dev server starts, so restart `npm run dev` after changing it.

With a site key set and no connected account, the site can give a visitor 3 free answers per 24 hours, or 5 per week for a signed-in TensorPass account without a plan. The counter under the chat shows the remaining free answers while the SDK reports them. Connect an account to keep going after that.

## Project layout

| File | What it does |
| --- | --- |
| `src/client.ts` | Creates the single `AiConnect` client from `VITE_TENSORPASS_SITE_KEY`. |
| `src/main.tsx` | Mounts the app inside `AiConnectProvider` and loads the SDK styles. |
| `src/App.tsx` | Connection card and chat screen: `ConnectButton`, `useAiConnect`, `useAiChat`. |
| `src/supportTools.ts` | The in-memory articles and the `search_help_articles` tool source. |
| `src/supportMessages.ts` | Turns `ConnectionState` and `AnswerFailure` values into display text and a support code/message pair. |
| `src/supportMessages.test.ts` | Tests the connection and failure text helpers. |
| `src/supportTools.test.ts` | Tests the tool schema, search matching, empty query, and unknown tool error. |
| `src/styles.css` | Page styles. |
| `vite.config.ts` | Vite with the React plugin; port 5180 for dev and preview, `strictPort` on. |

## Commands

| Command | What it does |
| --- | --- |
| `npm run dev` | Starts Vite on <http://localhost:5180>. |
| `npm test` | Runs both test files with Node's built-in test runner. |
| `npm run typecheck` | Runs `tsc --noEmit`. |
| `npm run build` | Type-checks and writes the production build to `dist/`. |
| `npm run preview` | Serves `dist/` on <http://localhost:5180>. |

Last run on Node.js 26.15.1, 2026-12-29:

```text
npm test          6 passed, 0 failed
npm run typecheck passed
npm run build     passed
npm run preview   served the page with HTTP 200
```

## Swapping the in-memory tool for a real MCP server

`src/supportTools.ts` implements the `ToolSource` interface directly. To use an MCP server instead, replace the tool object in `src/App.tsx`:

```ts
import { McpToolSource } from '@tensorpass/aiconnect';

const tools = new McpToolSource('/api/mcp', 'Support');
// useAiChat({ system: SYSTEM, tools })
```

Only point it at an MCP endpoint that already answers, because every question fails while the tools cannot be reached.

## Troubleshooting

| Symptom | Cause | Fix |
| --- | --- | --- |
| "No site key is configured" or a console warning about the missing key. | `VITE_TENSORPASS_SITE_KEY` is empty. | Fine for local testing. For free answers and TensorPass sign in, copy `.env.example` to `.env.local`, add the key, and restart `npm run dev`. |
| The connect window shows no wallets, only an install step. | AI Wallet is not installed in this browser. | Install AI Wallet and reload, or choose **Continue with OpenRouter** or **Continue with TensorPass** in the same window. TensorPass appears only with a site key. |
| Clicking **Connect your AI** does nothing, or sign in never finishes. | The popup was blocked or closed before finishing. | Allow popups for `localhost:5180`, then click **Connect your AI** again and finish in the popup. |
| The chat input is replaced by "Connect an AI account above". | No account is connected and no free answers are left. | Click **Connect your AI** and pick an account. |
| The chat says the free answers are used up. | The site key gave its 3 answers in 24 hours, or a signed-in TensorPass account used its 5 weekly answers. | Expected. Connect the visitor's own AI account to keep asking. |
| An answer fails and the red banner appears. | The provider, account, or wallet refused the request. | Expand **Technical details for support** and note the code (`account_limit`, `account_signed_out`, `plan_inactive`, `wallet_locked`, `provider_down`, `site_daily_limit`, and others the SDK defines). Fix the account, click **Dismiss failed turn**, then ask again. The raw error is also in the browser console. |
| `npm install`, `npm test`, or `npm run build` fails with an engine or syntax error. | Node.js is older than 22.18. | Run `node -v` and switch to Node.js 22.18 or later. The tests import `.ts` files directly, which Node only accepts from 22.18. |
| Port 5180 is already in use. | Another dev or preview server is running. | Stop the other process, or change `server.port` and `preview.port` in `vite.config.ts`. |

## Attribution and licence

- The starter code in this repository is MIT licensed. See `LICENSE`.
- [TensorPass AI Connect](https://github.com/tensorpass/aiconnect) is developed by TensorPass and licensed under Apache 2.0.
- The `@tensorpass/aiconnect` and `@tensorpass/aiconnect-react` packages are installed from npm and are not copied into this repository.

## Learn more

- [AI Connect README](https://github.com/tensorpass/aiconnect#readme)
- [AI Connect documentation](https://tensorpass.app/docs)
- [Failures the visitor reads](https://github.com/tensorpass/aiconnect#failures-the-visitor-reads)
- [Expose your site's tools over MCP](https://github.com/tensorpass/aiconnect#expose-your-sites-tools-over-mcp)
