import { render, screen } from '@testing-library/react';
import { act } from 'react';
import { MemoryRouter, Route, Routes } from 'react-router';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { apiFetch } from '@/shared/api/api-fetch';
import { useToastStore } from '@/shared/ui/toast/toast-store';

import { SessionExpiredRedirect } from './SessionExpiredRedirect';
import { tokenStorage } from './token-storage';

describe('SessionExpiredRedirect', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    tokenStorage.clear();
  });

  it('API가 재발급까지 실패하면 안내와 함께 로그인 화면으로 보낸다', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(() => Promise.resolve(Response.json({ success: false }, { status: 401 }))),
    );
    render(
      <MemoryRouter initialEntries={['/home']}>
        <SessionExpiredRedirect />
        <Routes>
          <Route path="/home" element={<p>홈</p>} />
          <Route path="/login" element={<p>로그인</p>} />
        </Routes>
      </MemoryRouter>,
    );

    await act(() => apiFetch('/api/v1/members/me').catch(() => undefined));

    expect(screen.getByText('로그인')).toBeInTheDocument();
    expect(useToastStore.getState().message).toBe('다시 로그인해 주세요');
  });
});
