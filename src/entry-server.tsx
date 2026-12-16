import { StrictMode } from 'react';
import { renderToString } from 'react-dom/server';
import App from './App.tsx';
import { PageView } from './components/Navbar.tsx';
import { ROUTE_META, canonicalUrlFor, buildRouteSchemas } from './config/seo.ts';

export function renderRoute(page: PageView) {
  const html = renderToString(
    <StrictMode>
      <App initialPage={page} />
    </StrictMode>
  );

  return {
    html,
    meta: ROUTE_META[page],
    canonicalUrl: canonicalUrlFor(page),
    schemas: buildRouteSchemas(page),
  };
}
