import type { ToolSource } from '@tensorpass/aiconnect';

// Small in-memory help center so the starter works with no server or MCP setup.
// Replace this object with `new McpToolSource('/api/mcp')` when you have a real MCP server.
const ARTICLES = [
  {
    id: 'reset-password',
    title: 'Reset your password',
    body: 'Open Account, choose Sign in and security, then Send reset link. The link expires in 30 minutes.',
  },
  {
    id: 'track-order',
    title: 'Track an order',
    body: 'Open Orders, pick the order and copy its tracking number. Tracking updates within 24 hours of shipping.',
  },
  {
    id: 'refund-policy',
    title: 'Refund policy',
    body: 'Unused items can be returned within 30 days. Start a return from Orders and keep the original packaging.',
  },
  {
    id: 'contact-support',
    title: 'Contact a person',
    body: 'If the help articles do not answer your question, email support@example.com with your order number.',
  },
];

export const supportTools: ToolSource = {
  async listTools() {
    return [
      {
        name: 'search_help_articles',
        title: 'Search help articles',
        description:
          'Find help articles whose title or body mentions any word of the query. '
          + 'Returns a JSON array of articles with id, title and body. '
          + 'Use it before answering questions about orders, refunds or accounts.',
        annotations: { readOnlyHint: true, openWorldHint: false },
        inputSchema: {
          type: 'object',
          properties: {
            query: {
              type: 'string',
              description: 'Words from the visitor question, such as "reset password" or "refund".',
            },
          },
          required: ['query'],
          additionalProperties: false,
        },
      },
    ];
  },

  async callTool(name, args) {
    if (name !== 'search_help_articles') {
      throw new Error(`Unknown tool: ${name}`);
    }
    const query = typeof args.query === 'string' ? args.query.trim().toLowerCase() : '';
    if (!query) {
      return JSON.stringify(ARTICLES);
    }
    const words = query.split(/\s+/).filter((word) => word.length > 2);
    const matches = ARTICLES.filter((article) => {
      const text = `${article.title} ${article.body}`.toLowerCase();
      return words.some((word) => text.includes(word));
    });
    return JSON.stringify(matches);
  },
};
