import type { AnswerFailure } from '@tensorpass/aiconnect-react';
import type { ConnectionState } from '@tensorpass/aiconnect';

// One plain sentence for each connection state. The SDK does the protocol work; this is the
// support-friendly explanation a visitor can act on.
export function connectionSummary(state: ConnectionState): string {
  switch (state.status) {
    case 'checking':
      return 'Looking for AI Wallet...';
    case 'noWallet':
      return 'AI Wallet was not found in this browser. Choose Connect your AI to use OpenRouter or TensorPass instead.';
    case 'disconnected':
      return 'AI Wallet is installed, but this site is not connected yet.';
    case 'connecting':
      return 'Approve the connection in the AI Wallet window...';
    case 'signingIn':
      return `Finish signing in with ${state.account === 'tensorpass' ? 'TensorPass' : 'OpenRouter'} in the popup window...`;
    case 'connected':
      return `Connected to ${state.providerName}${state.model ? ` (${state.model})` : ''}.`;
    case 'error':
      return `AI Wallet reported a problem: ${state.message}`;
  }
}

export interface FailureDetails {
  code: string | null;
  message: string | null;
}

// The visitor sees `failure.text`; the developer gets the code and the original error for logs.
export function failureDetails(failure: AnswerFailure | null): FailureDetails {
  if (!failure) {
    return { code: null, message: null };
  }
  const { cause } = failure;
  const message = cause instanceof Error
    ? cause.message
    : typeof cause === 'string' ? cause : null;
  return { code: failure.code, message };
}
