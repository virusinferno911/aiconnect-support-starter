import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { AnswerFailure } from '@tensorpass/aiconnect-react';
import { connectionSummary, failureDetails } from './supportMessages.ts';

test('connectionSummary turns each connection state into a plain sentence', () => {
  assert.match(connectionSummary({ status: 'checking' }), /Looking for AI Wallet/);
  assert.match(connectionSummary({ status: 'noWallet' }), /OpenRouter or TensorPass/);
  assert.match(connectionSummary({ status: 'disconnected' }), /not connected yet/);
  assert.match(connectionSummary({ status: 'connecting' }), /Approve the connection/);
  assert.match(connectionSummary({ status: 'signingIn', account: 'openrouter' }), /OpenRouter/);
  assert.match(connectionSummary({ status: 'signingIn', account: 'tensorpass' }), /TensorPass/);
  assert.match(connectionSummary({ status: 'error', message: 'Vault is locked' }), /Vault is locked/);
});

test('failureDetails keeps the code and the original error message for support', () => {
  const failure: AnswerFailure = {
    text: 'Your AI account is over its limit for now.',
    code: 'account_limit',
    cause: new Error('429 Too Many Requests'),
  };
  assert.deepEqual(failureDetails(failure), {
    code: 'account_limit',
    message: '429 Too Many Requests',
  });
  assert.deepEqual(failureDetails(null), { code: null, message: null });
});
