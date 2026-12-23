import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes, useLocation } from 'react-router';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import {
  servFetchNotifications,
  servFetchUnreadCount,
  servReadAllNotifications,
} from '@/services/notifications/notification-services';
import type { NotificationResponse } from '@/services/notifications/notification-types';
import { notificationQueries } from '@/services/notifications/queries';
import { servFetchPhotoDetail } from '@/services/photos/photo-services';
import { ApiError } from '@/shared/api/api-fetch';
import { createMutationCache } from '@/shared/api/mutation-cache';
import { Toast } from '@/shared/ui/toast';
import { useToastStore } from '@/shared/ui/toast/toast-store';

import { NotificationsPage } from './NotificationsPage';

vi.mock('@/services/notifications/notification-services', () => ({
  servFetchNotifications: vi.fn(),
  servFetchUnreadCount: vi.fn(),
  servReadAllNotifications: vi.fn(),
}));
vi.mock('@/services/photos/photo-services', () => ({ servFetchPhotoDetail: vi.fn() }));

const COLLEGE = { roomId: 'college', name: '대학 친구들', emoji: '🐣' };

function notification(overrides: Partial<NotificationResponse>): NotificationResponse {
  return {
    notificationId: 1,
    type: 'PHOTO_UPLOADED',
    actor: { memberId: 'jisu', nickname: '지수', profileImageUrl: null },
    actorCount: 1,
    room: COLLEGE,
    photoId: 'p-jisu',
    roomPhotoId: 1,
    thumbnailUrl: 'https://cdn.example.com/p-jisu.jpg',
    isPhotoOpen: true,
    targetId: null,
    isRead: true,
    isAvailable: true,
    createdAt: new Date().toISOString(),
    ...overrides,
  };
}

function page(content: NotificationResponse[]) {
  return { content, page: 0, size: 100, totalElements: content.length, totalPages: 1 };
}

function serveNotifications(content: NotificationResponse[]) {
  vi.mocked(servFetchNotifications).mockResolvedValue(page(content));
}

function CurrentPath() {
  return <p>현재 경로: {useLocation().pathname}</p>;
}

/** @param lastVisit 지난번에 들어왔을 때 받아 캐시에 남은 알림 */
function renderNotifications(lastVisit?: NotificationResponse[]) {
  const queryClient = new QueryClient({
    mutationCache: createMutationCache(),
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  });
  if (lastVisit) queryClient.setQueryData(notificationQueries.list().queryKey, page(lastVisit));
  render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter initialEntries={['/home', '/notifications']} initialIndex={1}>
        <Routes>
          <Route path="/home" element={<p>홈 화면</p>} />
          <Route path="/notifications" element={<NotificationsPage />} />
          <Route path="*" element={<CurrentPath />} />
        </Routes>
        <Toast />
      </MemoryRouter>
    </QueryClientProvider>,
  );
  return queryClient;
}

/** 문구가 들어 있는 알림 한 줄 */
async function findRow(message: string) {
  const text = await screen.findByText(message);
  const row = text.closest('li');
  if (!row) throw new Error(`"${message}" 알림이 없다`);
  return row;
}

beforeEach(() => {
  useToastStore.setState({ showCount: 0, message: '', hasCheck: true, isOpen: false });
  vi.mocked(servReadAllNotifications).mockResolvedValue({ updatedCount: 1 });
  vi.mocked(servFetchUnreadCount).mockResolvedValue({ hasUnread: false });
});

afterEach(() => {
  vi.clearAllMocks();
  Reflect.deleteProperty(document, 'startViewTransition');
});

describe('NotificationsPage', () => {
  it('뒤로 가기를 누르면 홈으로 돌아간다', async () => {
    serveNotifications([]);
    renderNotifications();

    await userEvent.click(screen.getByRole('button', { name: '뒤로 가기' }));

    expect(screen.getByText('홈 화면')).toBeInTheDocument();
  });

  it('뒤로 가기는 프로필처럼 화면 전환 효과 없이 바로 돌아간다', async () => {
    const startViewTransition = vi.fn();
    Object.defineProperty(document, 'startViewTransition', {
      configurable: true,
      value: startViewTransition,
    });
    serveNotifications([]);
    renderNotifications();

    await userEvent.click(screen.getByRole('button', { name: '뒤로 가기' }));

    expect(startViewTransition).not.toHaveBeenCalled();
    expect(screen.getByText('홈 화면')).toBeInTheDocument();
  });

  it('알림 문구와 그룹 이름을 보여 주고, 모르는 종류의 알림은 뺀다', async () => {
    serveNotifications([
      notification({ notificationId: 1, type: 'REACTION', actorCount: 4 }),
      notification({ notificationId: 2, type: 'MISSION_ARRIVED' }),
    ]);
    renderNotifications();

    const row = await findRow('지수님 외 3명이 내 사진에 반응했어요');
    expect(row).toHaveTextContent('대학 친구들 · 방금');
    expect(screen.getAllByRole('listitem')).toHaveLength(1);
  });

  it('그날 내가 안 올렸으면 친구 사진을 가리고, 올렸으면 그대로 보여 준다', async () => {
    serveNotifications([
      notification({ notificationId: 1, isPhotoOpen: false }),
      notification({ notificationId: 2, type: 'COMMENT', isPhotoOpen: true }),
    ]);
    renderNotifications();

    const locked = await findRow('지수님이 오늘의 사진을 올렸어요');
    expect(within(locked).getByRole('img', { name: '가려진 사진' })).toBeInTheDocument();
    const open = await findRow('지수님이 댓글을 남겼어요');
    expect(within(open).getByRole('img', { name: '사진' })).toBeInTheDocument();
  });

  it('안 읽은 알림이 있으면 모두 읽음으로 바꾸고 홈 종을 다시 읽되, 이번에는 점을 남긴다', async () => {
    serveNotifications([
      notification({ notificationId: 1, isRead: false }),
      notification({ notificationId: 2, type: 'COMMENT', isRead: true }),
    ]);
    const queryClient = renderNotifications();
    queryClient.setQueryData(notificationQueries.unreadCount().queryKey, { hasUnread: true });

    expect(
      within(await findRow('지수님이 오늘의 사진을 올렸어요')).getByText('새 알림'),
    ).toBeInTheDocument();
    expect(within(await findRow('지수님이 댓글을 남겼어요')).queryByText('새 알림')).toBeNull();
    await vi.waitFor(() => expect(servReadAllNotifications).toHaveBeenCalledTimes(1));
    await vi.waitFor(() =>
      expect(
        queryClient.getQueryState(notificationQueries.unreadCount().queryKey)?.isInvalidated,
      ).toBe(true),
    );
  });

  it('안 읽은 알림이 없으면 모두 읽음을 부르지 않는다', async () => {
    serveNotifications([notification({ isRead: true })]);
    renderNotifications();

    await findRow('지수님이 오늘의 사진을 올렸어요');

    expect(servReadAllNotifications).not.toHaveBeenCalled();
  });

  it('지난번에 읽은 알림에는 다시 들어왔을 때 점이 없다', async () => {
    serveNotifications([
      notification({ notificationId: 2, type: 'COMMENT', isRead: true }),
      notification({ notificationId: 1, isRead: true }),
    ]);
    renderNotifications([notification({ notificationId: 1, isRead: false })]);

    await findRow('지수님이 댓글을 남겼어요');

    expect(screen.queryByText('새 알림')).not.toBeInTheDocument();
    expect(servReadAllNotifications).not.toHaveBeenCalled();
  });

  it('다시 들어온 사이에 온 알림에는 점을 붙이고 모두 읽음으로 바꾼다', async () => {
    serveNotifications([
      notification({ notificationId: 2, type: 'COMMENT', isRead: false }),
      notification({ notificationId: 1, isRead: true }),
    ]);
    renderNotifications([notification({ notificationId: 1, isRead: true })]);

    expect(
      within(await findRow('지수님이 댓글을 남겼어요')).getByText('새 알림'),
    ).toBeInTheDocument();
    await vi.waitFor(() => expect(servReadAllNotifications).toHaveBeenCalledTimes(1));
  });

  it('알림이 없으면 빈 상태 안내를 보여 준다', async () => {
    serveNotifications([]);
    renderNotifications();

    expect(await screen.findByText('아직 알림이 없어요')).toBeInTheDocument();
    expect(screen.queryByRole('listitem')).not.toBeInTheDocument();
  });

  it('알림을 읽지 못하면 알리고, 다시 시도하면 목록을 보여 준다', async () => {
    const user = userEvent.setup();
    vi.mocked(servFetchNotifications).mockRejectedValueOnce(new ApiError(500, ''));
    renderNotifications();
    serveNotifications([notification({})]);

    await user.click(await screen.findByRole('button', { name: '다시 시도' }));

    expect(await findRow('지수님이 오늘의 사진을 올렸어요')).toBeInTheDocument();
  });

  it('사진 알림을 누르면 사진을 올린 날짜의 그룹 사진 상세로 간다', async () => {
    serveNotifications([notification({})]);
    vi.mocked(servFetchPhotoDetail).mockResolvedValue({
      photoId: 'p-jisu',
      uploadedAt: '2026-11-26T12:00:00Z',
      isOpen: true,
      reactions: [],
    });
    renderNotifications();

    await userEvent.click(
      within(await findRow('지수님이 오늘의 사진을 올렸어요')).getByRole('button'),
    );

    expect(
      await screen.findByText('현재 경로: /groups/college/photos/2026-11-26/p-jisu'),
    ).toBeInTheDocument();
    expect(servFetchPhotoDetail).toHaveBeenCalledWith('college', 'p-jisu', expect.anything());
  });

  it('누른 사진이 그사이 지워졌으면 이동하지 않고 삭제된 사진이라고 알린다', async () => {
    serveNotifications([notification({})]);
    vi.mocked(servFetchPhotoDetail).mockRejectedValue(new ApiError(404, ''));
    renderNotifications();

    await userEvent.click(
      within(await findRow('지수님이 오늘의 사진을 올렸어요')).getByRole('button'),
    );

    expect(await screen.findByRole('status')).toHaveTextContent('삭제된 사진이에요');
    expect(screen.queryByText(/현재 경로/)).not.toBeInTheDocument();
  });

  it('새 멤버 알림을 누르면 그 그룹 상세로 간다', async () => {
    serveNotifications([notification({ type: 'ROOM_JOINED', photoId: null, thumbnailUrl: null })]);
    renderNotifications();

    await userEvent.click(
      within(await findRow("지수님이 '대학 친구들' 방에 들어왔어요")).getByRole('button'),
    );

    expect(screen.getByText('현재 경로: /groups/college')).toBeInTheDocument();
  });

  it('볼 수 없는 알림을 누르면 이동하지 않고 까닭을 알린다', async () => {
    serveNotifications([notification({ isAvailable: false, thumbnailUrl: null })]);
    renderNotifications();

    await userEvent.click(
      within(await findRow('지수님이 오늘의 사진을 올렸어요')).getByRole('button'),
    );

    expect(screen.getByRole('status')).toHaveTextContent('삭제된 사진이에요');
    expect(servFetchPhotoDetail).not.toHaveBeenCalled();
  });

  it('그룹이 없어진 알림은 없어진 방이라고 적고, 누르면 없어진 방이라고 알린다', async () => {
    serveNotifications([
      notification({ type: 'ROOM_JOINED', room: null, isAvailable: false, thumbnailUrl: null }),
    ]);
    renderNotifications();

    const row = await findRow('지수님이 방에 들어왔어요');
    expect(row).toHaveTextContent('없어진 방 · 방금');
    await userEvent.click(within(row).getByRole('button'));

    expect(screen.getByRole('status')).toHaveTextContent('없어진 방이에요');
  });
});
