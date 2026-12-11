import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import {
  servFetchNotice,
  servFetchNotices,
  servReadAllNotices,
} from '@/services/notices/notice-services';
import type { NoticeDetail, NoticeSummary } from '@/services/notices/notice-types';
import { ApiError } from '@/shared/api/api-fetch';
import { createMutationCache } from '@/shared/api/mutation-cache';
import { Toast } from '@/shared/ui/toast';
import { useToastStore } from '@/shared/ui/toast/toast-store';

import { NoticeDetailPage } from './NoticeDetailPage';
import { NoticeListPage } from './NoticeListPage';

vi.mock('@/services/notices/notice-services', () => ({
  servFetchNotices: vi.fn(),
  servFetchNotice: vi.fn(),
  servFetchNoticeUnread: vi.fn(),
  servReadAllNotices: vi.fn(),
}));

const NOTICES: NoticeSummary[] = [
  {
    noticeId: 7,
    title: '서비스 이용약관 개정 안내',
    createdAt: '2027-02-28T10:00:00+09:00',
    isNew: true,
  },
  {
    noticeId: 6,
    title: '오늘의 미션 알림 설정 안내',
    createdAt: '2027-02-27T10:00:00+09:00',
    isNew: false,
  },
];

const DETAIL: NoticeDetail = {
  noticeId: 6,
  title: '오늘의 미션 알림 설정 안내',
  createdAt: '2027-02-27T10:00:00+09:00',
  content: '안녕하세요, 오미카입니다.\n\n오늘의 단어가 도착하면 알림으로 알려드려요.',
};

function renderNotices(initialEntries: string[], initialIndex?: number) {
  const queryClient = new QueryClient({
    mutationCache: createMutationCache(),
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  });
  render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter initialEntries={initialEntries} initialIndex={initialIndex}>
        <Routes>
          <Route path="/profile" element={<p>프로필 화면</p>} />
          <Route path="/profile/notices" element={<NoticeListPage />} />
          <Route path="/profile/notices/:noticeId" element={<NoticeDetailPage />} />
        </Routes>
        <Toast />
      </MemoryRouter>
    </QueryClientProvider>,
  );
}

describe('NoticeListPage', () => {
  beforeEach(() => {
    vi.mocked(servFetchNotices).mockReset().mockResolvedValue(NOTICES);
    vi.mocked(servFetchNotice).mockReset().mockResolvedValue(DETAIL);
    vi.mocked(servReadAllNotices).mockReset().mockResolvedValue(undefined);
    useToastStore.setState({ showCount: 0, message: '', hasCheck: true, isOpen: false });
  });

  it('서버가 준 순서대로 공지를 보여 준다', async () => {
    renderNotices(['/profile/notices']);

    const list = await screen.findByRole('list', { name: '공지 목록' });
    const cards = within(list).getAllByRole('button');
    expect(cards[0]).toHaveTextContent('서비스 이용약관 개정 안내2027.02.28');
    expect(cards[1]).toHaveTextContent('오늘의 미션 알림 설정 안내2027.02.27');
  });

  it('목록에 들어오면 공지를 모두 봤다고 서버에 알린다', async () => {
    renderNotices(['/profile/notices']);

    await screen.findByRole('list', { name: '공지 목록' });
    expect(servReadAllNotices).toHaveBeenCalled();
  });

  it('봤다고 알리지 못해도 토스트 없이 목록을 보여 준다', async () => {
    vi.mocked(servReadAllNotices).mockRejectedValue(new ApiError(500, ''));
    renderNotices(['/profile/notices']);

    await screen.findByRole('list', { name: '공지 목록' });
    await waitFor(() => expect(servReadAllNotices).toHaveBeenCalled());
    await new Promise((resolve) => setTimeout(resolve, 0));
    expect(useToastStore.getState().showCount).toBe(0);
  });

  it('목록을 읽지 못하면 안내를 보이고, 다시 시도하면 목록을 보여 준다', async () => {
    vi.mocked(servFetchNotices).mockRejectedValueOnce(new ApiError(500, ''));
    renderNotices(['/profile/notices']);

    expect(await screen.findByRole('alert')).toHaveTextContent('공지를 불러오지 못했어요');
    await userEvent.click(screen.getByRole('button', { name: '다시 시도' }));

    expect(await screen.findByRole('list', { name: '공지 목록' })).toBeInTheDocument();
  });

  it('공지 카드를 누르면 그 공지의 상세로 간다', async () => {
    renderNotices(['/profile/notices']);

    await userEvent.click(
      await screen.findByRole('button', { name: /오늘의 미션 알림 설정 안내/ }),
    );

    expect(
      await screen.findByRole('heading', { name: '오늘의 미션 알림 설정 안내' }),
    ).toBeInTheDocument();
    expect(screen.getByText(/오늘의 단어가 도착하면 알림으로 알려드려요/)).toBeInTheDocument();
    expect(servFetchNotice).toHaveBeenCalledWith(6, expect.any(AbortSignal));
  });

  it('상세에서 뒤로 가기를 누르면 공지 목록으로 돌아온다', async () => {
    renderNotices(['/profile/notices']);
    await userEvent.click(
      await screen.findByRole('button', { name: /오늘의 미션 알림 설정 안내/ }),
    );
    await screen.findByRole('heading', { name: '오늘의 미션 알림 설정 안내' });

    await userEvent.click(screen.getByRole('button', { name: '뒤로 가기' }));

    expect(await screen.findByRole('list', { name: '공지 목록' })).toBeInTheDocument();
  });

  it('목록에서 뒤로 가기를 누르면 프로필로 돌아간다', async () => {
    renderNotices(['/profile', '/profile/notices'], 1);

    await userEvent.click(screen.getByRole('button', { name: '뒤로 가기' }));

    expect(screen.getByText('프로필 화면')).toBeInTheDocument();
  });
});

describe('NoticeDetailPage', () => {
  beforeEach(() => {
    vi.mocked(servFetchNotices).mockReset().mockResolvedValue(NOTICES);
    vi.mocked(servFetchNotice).mockReset();
    vi.mocked(servReadAllNotices).mockReset().mockResolvedValue(undefined);
  });

  it('서버에 없는 공지면 공지 목록을 보여 준다', async () => {
    vi.mocked(servFetchNotice).mockRejectedValue(
      new ApiError(404, '', { code: 'RESOURCE_NOT_FOUND' }),
    );
    renderNotices(['/profile/notices/999']);

    expect(await screen.findByRole('list', { name: '공지 목록' })).toBeInTheDocument();
  });

  it('번호가 숫자가 아니면 서버에 묻지 않고 공지 목록을 보여 준다', async () => {
    renderNotices(['/profile/notices/abc']);

    expect(await screen.findByRole('list', { name: '공지 목록' })).toBeInTheDocument();
    expect(servFetchNotice).not.toHaveBeenCalled();
  });

  it('상세를 읽지 못하면 안내를 보이고, 다시 시도하면 공지를 보여 준다', async () => {
    vi.mocked(servFetchNotice)
      .mockRejectedValueOnce(new ApiError(0, '', { code: 'NETWORK_ERROR' }))
      .mockResolvedValue(DETAIL);
    renderNotices(['/profile/notices/6']);

    expect(await screen.findByRole('alert')).toHaveTextContent('연결이 불안정해요');
    await userEvent.click(screen.getByRole('button', { name: '다시 시도' }));

    expect(
      await screen.findByRole('heading', { name: '오늘의 미션 알림 설정 안내' }),
    ).toBeInTheDocument();
  });
});
