import { createClient } from '@aws-amplifygen3/backend-client-js';

const url = import.meta.env.AMPLIFY_BACKEND_URL as string | undefined;
const key = import.meta.env.AMPLIFY_BACKEND_PUBLISHABLE_KEY as string | undefined;

/**
 * Gen 3 backend client. Amplify injects the URL and publishable key as
 * environment variables at build time; Vite inlines them via define.
 */
export const backend = createClient(url ?? '', key ?? '');

export function isConfigured() {
  return Boolean(url && key);
}
