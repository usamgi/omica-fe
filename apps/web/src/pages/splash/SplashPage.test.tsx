import { act, render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { SPLASH_DURATION_MS, SPLASH_FADE_MS, SplashPage } from './SplashPage';

function renderSplash() {
  render(
    <MemoryRouter initialEntries={['/']}>
      <Routes>
        <Route path="/" element={<SplashPage />} />
        <Route path="/login" element={<p>로그인 화면</p>} />
      </Routes>
    </MemoryRouter>,
  );
}

describe('SplashPage', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  it('로고를 보여 주다가, 마지막에 흐려지는 시간만큼 앞서 로그인으로 넘어가기 시작한다', () => {
    renderSplash();

    expect(screen.getByRole('img', { name: 'Omica' })).toBeInTheDocument();

    act(() => vi.advanceTimersByTime(SPLASH_DURATION_MS - SPLASH_FADE_MS - 1));
    expect(screen.queryByText('로그인 화면')).not.toBeInTheDocument();

    act(() => vi.advanceTimersByTime(1));
    expect(screen.getByText('로그인 화면')).toBeInTheDocument();
  });

  it('앱 안에서는 스플래시 없이 바로 로그인으로 간다', () => {
    vi.stubGlobal('navigator', { userAgent: 'Mozilla/5.0 OmicaApp' });

    renderSplash();

    expect(screen.getByText('로그인 화면')).toBeInTheDocument();
    expect(screen.queryByRole('img', { name: 'Omica' })).not.toBeInTheDocument();
  });
});
