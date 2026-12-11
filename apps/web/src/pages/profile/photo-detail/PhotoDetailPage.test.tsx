import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { servFetchMyDayPhotos } from '@/services/photos/photo-services';
import type { MyPhotoPageResponse, MyPhotoResponse } from '@/services/photos/photo-types';
import { ApiError } from '@/shared/api/api-fetch';
import { Toast } from '@/shared/ui/toast';
import { useToastStore } from '@/shared/ui/toast/toast-store';

import { PhotoDetailPage } from './PhotoDetailPage';

vi.mock('@/services/photos/photo-services', () => ({
  servFetchMyDayPhotos: vi.fn(),
}));

function myPhoto(photoId: string, caption: string | null, createdAt: string): MyPhotoResponse {
  return {
    photoId,
    missionDate: '2026-11-10',
    missionWord: '하늘',
    caption,
    thumbnailUrl: `https://cdn.test/${photoId}-thumb.jpg`,
    originalUrl: `https://cdn.test/${photoId}.jpg`,
    createdAt,
  };
}

/** 2026년 11월 10일에 올린 사진 2장. 두 번째는 한마디가 없습니다. 시각은 기기 시간대로 읽히도록 시간대 없이 둡니다. */
const NOVEMBER_10: MyPhotoPageResponse = {
  content: [
    myPhoto('p1', '구름이 손에 잡힐 것 같았던 날', '2026-11-10T15:12:00'),
    myPhoto('p2', null, '2026-11-10T17:30:00'),
  ],
};

function renderDetail(date: string) {
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter initialEntries={['/profile', `/profile/photos/${date}`]} initialIndex={1}>
        <Routes>
          <Route path="/profile" element={<p>프로필 화면</p>} />
          <Route path="/profile/photos/:date" element={<PhotoDetailPage />} />
        </Routes>
        <Toast />
      </MemoryRouter>
    </QueryClientProvider>,
  );
}

/** 11월 10일 사진 상세를 열고 사진을 다 읽을 때까지 기다립니다. */
async function renderNovember10() {
  renderDetail('2026-11-10');
  await screen.findByRole('heading', { name: '하늘' });
}

/** 사진 카드 위에서 손가락을 `from`에서 `to`까지 가로로 밀었다 뗍니다. */
async function swipe(from: number, to: number) {
  const carousel = screen.getByRole('region', { name: '사진' });
  await userEvent.pointer([
    { keys: '[TouchA>]', target: carousel, coords: { clientX: from } },
    { pointerName: 'TouchA', target: carousel, coords: { clientX: to } },
    { keys: '[/TouchA]', target: carousel, coords: { clientX: to } },
  ]);
}

describe('PhotoDetailPage', () => {
  beforeEach(() => {
    vi.mocked(servFetchMyDayPhotos).mockReset().mockResolvedValue(NOVEMBER_10);
    useToastStore.setState({ showCount: 0, message: '', hasCheck: true, isOpen: false });
  });

  it('그날의 단어와 첫 사진의 날짜·시간을 보여 준다', async () => {
    await renderNovember10();

    expect(servFetchMyDayPhotos).toHaveBeenCalledWith('2026-11-10', expect.any(AbortSignal));
    expect(screen.getByText('11월 10일 · 오후 3:12')).toBeInTheDocument();
    expect(screen.getByText('구름이 손에 잡힐 것 같았던 날')).toBeInTheDocument();
  });

  it('왼쪽으로 60px 이상 밀면 다음 사진의 시간으로 바뀌고, 오른쪽으로 밀면 돌아온다', async () => {
    await renderNovember10();

    await swipe(300, 200);
    expect(screen.getByText('11월 10일 · 오후 5:30')).toBeInTheDocument();

    await swipe(200, 300);
    expect(screen.getByText('11월 10일 · 오후 3:12')).toBeInTheDocument();
  });

  it('60px 미만으로 밀면 넘어가지 않는다', async () => {
    await renderNovember10();

    await swipe(300, 250);

    expect(screen.getByText('11월 10일 · 오후 3:12')).toBeInTheDocument();
  });

  it('키보드 좌우 화살표로 넘기고, 마지막 사진에서는 더 넘어가지 않는다', async () => {
    await renderNovember10();
    screen.getByRole('region', { name: '사진' }).focus();

    await userEvent.keyboard('{ArrowRight}');
    expect(screen.getByText('11월 10일 · 오후 5:30')).toBeInTheDocument();

    await userEvent.keyboard('{ArrowRight}');
    expect(screen.getByText('11월 10일 · 오후 5:30')).toBeInTheDocument();

    await userEvent.keyboard('{ArrowLeft}');
    expect(screen.getByText('11월 10일 · 오후 3:12')).toBeInTheDocument();
  });

  it('지금 사진의 더보기만 누를 수 있고, 누르면 준비 중 안내가 뜬다', async () => {
    await renderNovember10();

    const moreButtons = screen.getAllByRole('button', { name: '사진 메뉴' });
    expect(moreButtons).toHaveLength(1);

    await userEvent.click(moreButtons[0]);

    expect(await screen.findByRole('status')).toHaveTextContent('아직 준비 중이에요');
  });

  it('뒤로 가기를 누르면 프로필로 돌아간다', async () => {
    await renderNovember10();

    await userEvent.click(screen.getByRole('button', { name: '뒤로 가기' }));

    expect(screen.getByText('프로필 화면')).toBeInTheDocument();
  });

  it('한마디가 없는 사진에는 한마디 칩을 그리지 않는다', async () => {
    await renderNovember10();
    screen.getByRole('region', { name: '사진' }).focus();

    await userEvent.keyboard('{ArrowRight}');

    expect(screen.getByText('11월 10일 · 오후 5:30')).toBeInTheDocument();
    expect(screen.getAllByText('구름이 손에 잡힐 것 같았던 날')).toHaveLength(1);
  });

  it('사진이 없는 날짜로 들어오면 프로필로 돌려보낸다', async () => {
    vi.mocked(servFetchMyDayPhotos).mockResolvedValue({ content: [] });
    renderDetail('2026-11-06');

    expect(await screen.findByText('프로필 화면')).toBeInTheDocument();
  });

  it('날짜 모양이 아니면 서버에 묻지 않고 프로필로 돌려보낸다', () => {
    renderDetail('yesterday');

    expect(screen.getByText('프로필 화면')).toBeInTheDocument();
    expect(servFetchMyDayPhotos).not.toHaveBeenCalled();
  });

  it('사진을 읽지 못하면 원인 코드와 함께 문제 안내를 보여 준다', async () => {
    vi.mocked(servFetchMyDayPhotos).mockRejectedValue(
      new ApiError(0, '', { code: 'NETWORK_ERROR' }),
    );
    renderDetail('2026-11-10');

    expect(await screen.findByRole('heading', { name: '앗, 문제가 생겼어요' })).toBeInTheDocument();
    expect(screen.getByText('NETWORK_ERROR')).toBeInTheDocument();
  });
});
