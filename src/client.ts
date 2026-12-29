import { AiConnect } from '@tensorpass/aiconnect';

const rawSiteKey = import.meta.env.VITE_TENSORPASS_SITE_KEY?.trim();

// The site key is public. Leaving it out is fine for local testing: the chat still works with
// AI Wallet or an OpenRouter sign in, but the free answers and TensorPass sign in stay off.
export const siteKey = rawSiteKey ? rawSiteKey : undefined;

export const client = new AiConnect({ siteKey });
