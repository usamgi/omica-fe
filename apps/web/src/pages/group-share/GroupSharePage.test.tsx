import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes, useLocation } from 'react-router';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { servFetchRoomPhotos } from '@/services/photos/photo-services';
import type { RoomPhotoResponse } from '@/services/photos/photo-types';
import { servFetchRoomDetail, servFetchRoomMissions } from '@/services/rooms/rooms-services';
import type { RoomDetailResponse, RoomMissionResponse } from '@/services/rooms/rooms-types';
import { ApiError } from '@/shared/api/api-fetch';
import { Toast } from '@/shared/ui/toast';
import { useToastStore } from '@/shared/ui/toast/toast-store';

import { GroupSharePage } from './GroupSharePage';
import { AppUpdateRequiredError, shareCardImage } from './share-image';

vi.mock('./share-image', async (importOriginal) => ({
  ...(await importOriginal<typeof import('./share-image')>()),
  shareCardImage: vi.fn(),
}));
vi.mock('@/services/rooms/rooms-services', () => ({
  servFetchRoomDetail: vi.fn(),
  servFetchRoomMissions: vi.fn(),
}));
vi.mock('@/services/photos/photo-services', () => ({ servFetchRoomPhotos: vi.fn() }));

const ROOM: RoomDetailResponse = {
  roomId: 'r-1',
  name: '회사 동기',
  emoji: '🐣',
  myNickname: '셀린',
  memberCount: 3,
  maxMembers: 10,
  isFavorite: false,
  joinedAt: '2026-11-01T00:00:00Z',
  createdAt: '2026-11-01T00:00:00Z',
};

const TODAY: RoomMissionResponse = {
  dailyMissionId: 2,
  missionDate: '2026-11-26',
  word: '하늘',
  participantCount: 2,
  isToday: true,
  uploadedByMe: true,
};
const LOCKED_DAY: RoomMissionResponse = {
  dailyMissionId: 1,
  missionDate: '2026-11-25',
  word: '붕어빵',
  participantCount: 1,
  isToday: false,
  uploadedByMe: false,
};

function photo(
  photoId: string,
  author: { memberId: string; nickname: string },
  overrides: Partial<RoomPhotoResponse> = {},
): RoomPhotoResponse {
  return {
    photoId,
    roomPhotoId: 1,
    author: { ...author, profileImageUrl: null },
    caption: null,
    thumbnailUrl: `https://cdn.example.com/${photoId}.jpg`,
    originalUrl: null,
    isOpen: true,
    isMine: false,
    reactionCount: 0,
    commentCount: 0,
    uploadedAt: '2026-11-26T03:00:00Z',
    ...overrides,
  };
}

function CurrentPath() {
  return <p>현재 경로: {useLocation().pathname}</p>;
}

function renderShare(path: string) {
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter initialEntries={[path]}>
        <Routes>
          <Route path="/groups/:groupId/share/:date" element={<GroupSharePage />} />
          <Route path="*" element={<CurrentPath />} />
        </Routes>
        <Toast />
      </MemoryRouter>
    </QueryClientProvider>,
  );
}

/** 공유 프레임이 그려질 때까지 기다립니다. */
async function renderLoadedShare() {
  renderShare('/groups/r-1/share/2026-11-26');
  await screen.findByRole('region', { name: '공유 프레임' });
}

function frame(name: string) {
  return screen.getByRole('group', { name: new RegExp(`^${name} 프레임`) });
}

/** jsdom에는 레이아웃이 없어 폭을 정해 주고 스크롤 위치로 민 것을 흉내 냅니다. */
function swipeTo(index: number) {
  const track = screen.getByRole('region', { name: '공유 프레임' });
  Object.defineProperty(track, 'clientWidth', { configurable: true, value: 400 });
  fireEvent.scroll(track, { target: { scrollLeft: index * 400 } });
}

beforeEach(() => {
  vi.mocked(servFetchRoomDetail).mockResolvedValue(ROOM);
  vi.mocked(servFetchRoomMissions).mockResolvedValue([TODAY, LOCKED_DAY]);
  vi.mocked(servFetchRoomPhotos).mockResolvedValue({
    content: [
      photo('p-me', { memberId: 'me', nickname: '셀린' }, { isMine: true }),
      photo('p-yuri', { memberId: 'yuri', nickname: '유리' }),
    ],
  });
});

afterEach(() => {
  vi.clearAllMocks();
  useToastStore.setState({ isOpen: false });
});

describe('GroupSharePage', () => {
  it('프레임마다 그룹 이름, 키워드와 그 프레임의 날짜 표기를 보여 준다', async () => {
    await renderLoadedShare();

    expect(servFetchRoomPhotos).toHaveBeenCalledWith('r-1', '2026-11-26', expect.anything());
    for (const [name, dateText] of [
      ['기본', '우리들의 11월 26일'],
      ['눈사람', '2026.11.26 (목)'],
      ['창문', '2026.11.26 (목)'],
    ]) {
      const card = within(frame(name));
      expect(card.getByText('회사 동기')).toBeInTheDocument();
      expect(card.getByRole('heading', { level: 2 })).toHaveTextContent('하늘');
      expect(card.getByText(dateText)).toBeInTheDocument();
    }
  });

  it('내 사진을 맨 앞에 두고 그날 올린 사람의 사진만 보여 준다', async () => {
    vi.mocked(servFetchRoomPhotos).mockResolvedValue({
      content: [
        photo('p-yuri', { memberId: 'yuri', nickname: '유리' }),
        photo('p-me', { memberId: 'me', nickname: '셀린' }, { isMine: true }),
      ],
    });
    await renderLoadedShare();

    const figures = within(frame('기본')).getAllByRole('figure');
    expect(figures.map((figure) => figure.getAttribute('aria-label'))).toEqual([
      '나의 사진',
      '유리의 사진',
    ]);
  });

  it('공유하기를 누르면 처음에는 기본 프레임을 이미지로 만들어 공유한다', async () => {
    const user = userEvent.setup();
    await renderLoadedShare();

    await user.click(screen.getByRole('button', { name: '공유하기' }));

    const [card, fileName] = vi.mocked(shareCardImage).mock.calls[0];
    expect(frame('기본')).toContainElement(card);
    expect(fileName).toBe('omica-r-1-2026-11-26.png');
  });

  it('프레임을 넘긴 뒤 공유하면 지금 보이는 프레임을 공유한다', async () => {
    const user = userEvent.setup();
    await renderLoadedShare();

    swipeTo(2);
    await user.click(screen.getByRole('button', { name: '공유하기' }));

    expect(frame('창문')).toContainElement(vi.mocked(shareCardImage).mock.calls[0][0]);
  });

  it('다른 프레임으로 넘기면 보던 프레임은 맨 위로 돌아간다', async () => {
    await renderLoadedShare();
    frame('기본').scrollTop = 200;

    swipeTo(0.7);
    expect(frame('기본').scrollTop).toBe(200);

    swipeTo(1);
    expect(frame('기본').scrollTop).toBe(0);
  });

  it('공유창을 닫으면 아무것도 알리지 않는다', async () => {
    vi.mocked(shareCardImage).mockRejectedValue(new DOMException('', 'AbortError'));
    const user = userEvent.setup();
    await renderLoadedShare();

    await user.click(screen.getByRole('button', { name: '공유하기' }));

    expect(screen.getByRole('status')).toBeEmptyDOMElement();
  });

  it('공유하지 못하면 토스트로 알린다', async () => {
    vi.mocked(shareCardImage).mockRejectedValue(new Error('실패'));
    const user = userEvent.setup();
    await renderLoadedShare();

    await user.click(screen.getByRole('button', { name: '공유하기' }));

    expect(screen.getByRole('status')).toHaveTextContent('이미지를 공유하지 못했어요');
  });

  it('공유 기능이 없는 이전 앱이면 업데이트하라고 알린다', async () => {
    vi.mocked(shareCardImage).mockRejectedValue(new AppUpdateRequiredError());
    const user = userEvent.setup();
    await renderLoadedShare();

    await user.click(screen.getByRole('button', { name: '공유하기' }));

    expect(screen.getByRole('status')).toHaveTextContent('앱을 업데이트하면 공유할 수 있어요');
  });

  it('주소로 바로 들어왔으면 뒤로 가기가 그룹 상세로 간다', async () => {
    const user = userEvent.setup();
    await renderLoadedShare();

    await user.click(screen.getByRole('button', { name: '뒤로 가기' }));

    expect(screen.getByText('현재 경로: /groups/r-1')).toBeInTheDocument();
  });

  it('미션이 없는 날짜면 찾을 수 없다고 알린다', async () => {
    renderShare('/groups/r-1/share/2020-01-01');

    expect(await screen.findByText('공유할 사진을 찾을 수 없어요')).toBeInTheDocument();
  });

  it('내가 안 올린 날이면 공유하지 못하게 찾을 수 없다고 알린다', async () => {
    renderShare('/groups/r-1/share/2026-11-25');

    expect(await screen.findByText('공유할 사진을 찾을 수 없어요')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: '공유하기' })).not.toBeInTheDocument();
  });

  it('내가 멤버가 아닌 그룹이면 찾을 수 없다고 알린다', async () => {
    vi.mocked(servFetchRoomDetail).mockRejectedValue(
      new ApiError(403, '', { code: 'NOT_ROOM_MEMBER' }),
    );
    renderShare('/groups/r-1/share/2026-11-26');

    expect(await screen.findByText('공유할 사진을 찾을 수 없어요')).toBeInTheDocument();
  });

  it('읽지 못하면 알리고, 다시 시도하면 공유 프레임을 보여 준다', async () => {
    const user = userEvent.setup();
    vi.mocked(servFetchRoomPhotos).mockRejectedValueOnce(new ApiError(500, ''));
    renderShare('/groups/r-1/share/2026-11-26');

    await user.click(await screen.findByRole('button', { name: '다시 시도' }));

    expect(await screen.findByRole('region', { name: '공유 프레임' })).toBeInTheDocument();
  });
});
