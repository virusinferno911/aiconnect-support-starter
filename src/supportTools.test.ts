import assert from 'node:assert/strict';
import { test } from 'node:test';
import { supportTools } from './supportTools.ts';

async function search(query: string) {
  const raw = await supportTools.callTool('search_help_articles', { query });
  assert.equal(typeof raw, 'string');
  return JSON.parse(raw as string) as Array<{ id: string; title: string; body: string }>;
}

test('listTools describes search_help_articles as a read-only tool', async () => {
  const tools = await supportTools.listTools();
  assert.equal(tools.length, 1);
  const tool = tools[0];
  assert.ok(tool);
  assert.equal(tool.name, 'search_help_articles');
  assert.equal(tool.annotations?.readOnlyHint, true);
  assert.equal(tool.annotations?.openWorldHint, false);
  assert.deepEqual(tool.inputSchema.required, ['query']);
});

test('callTool returns articles that mention any word of the query', async () => {
  const reset = await search('reset password');
  assert.deepEqual(reset.map((article) => article.id), ['reset-password']);

  const refund = await search('refund policy');
  assert.deepEqual(refund.map((article) => article.id), ['refund-policy']);
});

test('callTool returns every article when the query is empty', async () => {
  const matches = await search('   ');
  assert.equal(matches.length, 4);
});

test('callTool rejects an unknown tool name', async () => {
  await assert.rejects(
    () => supportTools.callTool('delete_orders', { query: 'all' }),
    /Unknown tool: delete_orders/,
  );
});
