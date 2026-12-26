import { QueryClientProvider } from '@tanstack/react-query';
import { Analytics } from '@vercel/analytics/react';
import { SpeedInsights } from '@vercel/speed-insights/react';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import 'pretendard/dist/web/variable/pretendardvariable-dynamic-subset.css';

import { App } from './App';
import { queryClient } from './shared/api/query-client';
import { maskEventUrl } from './shared/lib/mask-event-url';
import './index.css';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <App />
    </QueryClientProvider>
    {import.meta.env.PROD ? (
      <>
        <Analytics beforeSend={maskEventUrl} />
        <SpeedInsights beforeSend={maskEventUrl} />
      </>
    ) : null}
  </StrictMode>,
);
