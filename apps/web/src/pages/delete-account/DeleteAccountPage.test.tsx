import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';

import { App } from '@/App';

describe('DeleteAccountPage', () => {
  beforeEach(() => {
    window.history.replaceState(null, '', '/delete-account');
  });

  it('로그인하지 않아도 앱 이름과 삭제 요청 방법을 보여 준다', () => {
    render(
      <QueryClientProvider client={new QueryClient()}>
        <App />
      </QueryClientProvider>,
    );

    expect(
      screen.getByRole('heading', { name: '오미카(OMICA) 계정 삭제 안내' }),
    ).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: '앱 없이 삭제 요청하기' })).toBeInTheDocument();
    expect(screen.getByText(/team\.usamgi@gmail\.com/)).toBeInTheDocument();
    expect(window.location.pathname).toBe('/delete-account');
  });
});
