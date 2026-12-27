import { APP_PUSH_EVENT, type AppPushEvent, type PushData } from '@mission/shared';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes, useLocation, useNavigate } from 'react-router';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { servFetchPhotoDetail } from '@/services/photos/photo-services';
import { ApiError } from '@/shared/api/api-fetch';
import { requestAppPushToken, stopAppPush } from '@/shared/push/app-push';
import { Toast } from '@/shared/ui/toast';

import { PushOpenRedirect } from './PushOpenRedirect';

vi.mock('@/services/photos/photo-services', () => ({ servFetchPhotoDetail: vi.fn() }));

function CurrentPath() {
  return <p>현재 경로: {useLocation().pathname}</p>;
}

function BackButton() {
  const navigate = useNavigate();
  return (
    <button type="button" onClick={() => void navigate(-1)}>
      뒤로
    </button>
  );
}

function renderInApp(entries = ['/groups']) {
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter initialEntries={entries} initialIndex={entries.length - 1}>
        <PushOpenRedirect />
        <BackButton />
        <Routes>
          <Route path="*" element={<CurrentPath />} />
        </Routes>
        <Toast />
      </MemoryRouter>
    </QueryClientProvider>,
  );
}

function tapNotification(data: PushData) {
  const detail: AppPushEvent = { type: 'open', data };
  act(() => {
    window.dispatchEvent(new CustomEvent(APP_PUSH_EVENT, { detail }));
  });
}

beforeEach(() => {
  vi.stubGlobal('navigator', { ...navigator, userAgent: 'OmicaApp/ios OmicaNativePush' });
  window.ReactNativeWebView = { postMessage: vi.fn() };
  requestAppPushToken(false);
});

afterEach(() => {
  stopAppPush();
  vi.unstubAllGlobals();
  delete window.ReactNativeWebView;
});

describe('PushOpenRedirect', () => {
  it('채팅 알림을 누르면 그 그룹 채팅으로 간다', async () => {
    renderInApp();

    tapNotification({ type: 'CHAT', roomId: 'room-1', messageId: '7' });

    expect(await screen.findByText('현재 경로: /groups/room-1/chat')).toBeInTheDocument();
  });

  it('사진 업로드 알림을 누르면 사진을 올린 날짜의 그룹 사진 상세로 간다', async () => {
    vi.mocked(servFetchPhotoDetail).mockResolvedValue({
      photoId: 'photo-1',
      uploadedAt: '2026-11-26T12:00:00Z',
      isOpen: true,
      reactions: [],
    });
    renderInApp();

    tapNotification({ type: 'PHOTO_UPLOADED', roomId: 'room-1', photoId: 'photo-1' });

    expect(
      await screen.findByText('현재 경로: /groups/room-1/photos/2026-11-26/photo-1'),
    ).toBeInTheDocument();
  });

  it('누른 알림의 사진이 지워졌으면 이동하지 않고 삭제된 사진이라고 알린다', async () => {
    vi.mocked(servFetchPhotoDetail).mockRejectedValue(new ApiError(404, ''));
    renderInApp();

    tapNotification({ type: 'REACTION', roomId: 'room-1', photoId: 'photo-1' });

    expect(await screen.findByRole('status')).toHaveTextContent('삭제된 사진이에요');
    expect(screen.getByText('현재 경로: /groups')).toBeInTheDocument();
  });

  it('이미 보고 있는 화면의 알림을 누르면 화면을 더 쌓지 않는다', async () => {
    renderInApp(['/groups', '/home']);

    tapNotification({ type: 'WORD_ARRIVED' });
    await userEvent.click(screen.getByRole('button', { name: '뒤로' }));

    expect(screen.getByText('현재 경로: /groups')).toBeInTheDocument();
  });

  it('로그아웃한 뒤 누른 알림으로는 이동하지 않는다', () => {
    stopAppPush();
    renderInApp();

    tapNotification({ type: 'CHAT', roomId: 'room-1' });

    expect(screen.getByText('현재 경로: /groups')).toBeInTheDocument();
  });
});
