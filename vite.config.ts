import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import dotenv from 'dotenv';
import path from 'path';
import { defineConfig } from 'vite';

dotenv.config({ path: '.env.local' });
dotenv.config();

const LOCAL_API_ROUTES: Record<string, string> = {
  '/api/admin/login': '/api/admin/login.ts',
  '/api/admin/logout': '/api/admin/logout.ts',
  '/api/admin/session': '/api/admin/session.ts',
  '/api/admin/refresh-session': '/api/admin/refresh-session.ts',
  '/api/admin/upload-signature': '/api/admin/upload-signature.ts',
  '/api/cms/content': '/api/cms/content.ts',
  '/api/bookings': '/api/bookings/index.ts',
  '/api/feedback/improve': '/api/feedback/improve.ts',
};

export default defineConfig(() => {
  const host =
    process.env.VERCEL_PROJECT_PRODUCTION_URL ||
    process.env.VERCEL_URL ||
    'reallooks.in';
  const siteUrl = host.startsWith('http') ? host : `https://${host}`;

  return {
    plugins: [
      react(),
      tailwindcss(),
      {
        name: 'inject-site-url',
        transformIndexHtml(html) {
          return html.replace(/__SITE_URL__/g, siteUrl);
        },
      },
      {
        name: 'local-vercel-api-dev',
        configureServer(server) {
          server.middlewares.use(async (req, res, next) => {
            const urlPath = (req.url || '').split('?')[0];
            const handlerPath = LOCAL_API_ROUTES[urlPath];
            if (!handlerPath) return next();
            try {
              dotenv.config({ path: '.env.local', override: true });
              const mod = await server.ssrLoadModule(handlerPath);
              await mod.default(req, res);
            } catch (err) {
              res.statusCode = 500;
              res.setHeader('Content-Type', 'application/json');
              res.end(JSON.stringify({ error: String(err) }));
            }
          });
        },
      },
    ],
    resolve: {
      alias: {
        '@': path.resolve(import.meta.dirname, '.'),
      },
    },
    server: {
      hmr: process.env.DISABLE_HMR !== 'true',
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
