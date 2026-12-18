import { defineConfig, loadEnv, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';

const DEFAULT_API = 'https://ict10-backend.onrender.com/api/v1';

/**
 * GitHub Pages cannot set response headers, so the Content-Security-Policy ships as a <meta> tag.
 * Production builds only: the dev server needs inline scripts for hot reload.
 * connect-src is limited to this site + the configured backend origin.
 */
function contentSecurityPolicy(apiBase: string): Plugin {
  const apiOrigin = new URL(apiBase).origin;
  const csp = [
    "default-src 'self'",
    "script-src 'self'",
    "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
    "font-src 'self' https://fonts.gstatic.com data:",
    "img-src 'self' data: blob: https:",
    "media-src 'self' https:",
    `connect-src 'self' ${apiOrigin}`,
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
  ].join('; ');
  return {
    name: 'inject-csp',
    apply: 'build',
    transformIndexHtml: () => [
      { tag: 'meta', attrs: { 'http-equiv': 'Content-Security-Policy', content: csp }, injectTo: 'head-prepend' },
      { tag: 'meta', attrs: { name: 'referrer', content: 'strict-origin-when-cross-origin' }, injectTo: 'head-prepend' },
    ],
  };
}

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  return {
    plugins: [react(), contentSecurityPolicy(env.VITE_API_BASE_URL || DEFAULT_API)],
    base: '/',
    server: {
      port: 3000,
      open: false,
      host: true,
    },
  };
});
