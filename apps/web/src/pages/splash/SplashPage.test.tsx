import { APP_SPLASH_USER_AGENT } from '@mission/shared';
import { act, render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { SPLASH_DURATION_MS, SPLASH_FADE_MS, SplashPage } from './SplashPage';
import { resolveStartPath } from './start-path';

vi.mock('./start-path', () => ({ resolveStartPath: vi.fn() }));

function renderSplash() {
  render(
    <MemoryRouter initialEntries={['/']}>
      <Routes>
        <Route path="/" element={<SplashPage />} />
        <Route path="/login" element={<p>로그인 화면</p>} />
        <Route path="/home" element={<p>홈 화면</p>} />
      </Routes>
    </MemoryRouter>,
  );
}

describe('SplashPage', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.mocked(resolveStartPath).mockResolvedValue('/login');
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
    vi.mocked(resolveStartPath).mockReset();
  });

  it('로고를 보여 주다가, 마지막에 흐려지는 시간만큼 앞서 정한 화면으로 넘어가기 시작한다', async () => {
    renderSplash();

    expect(screen.getByRole('img', { name: 'Omica' })).toBeInTheDocument();

    await act(() => vi.advanceTimersByTimeAsync(SPLASH_DURATION_MS - SPLASH_FADE_MS - 1));
    expect(screen.queryByText('로그인 화면')).not.toBeInTheDocument();

    await act(() => vi.advanceTimersByTimeAsync(1));
    expect(screen.getByText('로그인 화면')).toBeInTheDocument();
  });

  it('내 정보 조회가 모션보다 늦으면 응답이 온 뒤에 넘어간다', async () => {
    let finish: (path: '/home') => void = () => {};
    vi.mocked(resolveStartPath).mockReturnValue(
      new Promise<'/home'>((resolve) => (finish = resolve)),
    );
    renderSplash();

    await act(() => vi.advanceTimersByTimeAsync(SPLASH_DURATION_MS));
    expect(screen.getByRole('img', { name: 'Omica' })).toBeInTheDocument();

    await act(async () => finish('/home'));
    expect(screen.getByText('홈 화면')).toBeInTheDocument();
  });

  it('첫 화면이 배경뿐인 앱에서는 모션을 보여 준 뒤 넘어간다', async () => {
    vi.stubGlobal('navigator', { userAgent: `Mozilla/5.0 OmicaApp ${APP_SPLASH_USER_AGENT}` });

    renderSplash();

    expect(screen.getByRole('img', { name: 'Omica' })).toBeInTheDocument();
    await act(() => vi.advanceTimersByTimeAsync(SPLASH_DURATION_MS - SPLASH_FADE_MS));
    expect(screen.getByText('로그인 화면')).toBeInTheDocument();
  });

  it('로고를 이미 보여 준 이전 앱에서는 스플래시 없이 조회가 끝나는 대로 넘어간다', async () => {
    vi.stubGlobal('navigator', { userAgent: 'Mozilla/5.0 OmicaApp' });
    vi.mocked(resolveStartPath).mockResolvedValue('/home');

    renderSplash();

    expect(screen.queryByRole('img', { name: 'Omica' })).not.toBeInTheDocument();
    await act(() => vi.advanceTimersByTimeAsync(0));
    expect(screen.getByText('홈 화면')).toBeInTheDocument();
  });
});
