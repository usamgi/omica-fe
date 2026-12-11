import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes, useLocation } from 'react-router';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { servFetchRoomPhotos } from '@/services/photos/photo-services';
import type { RoomPhotoResponse } from '@/services/photos/photo-types';
import {
  servFetchRoomDetail,
  servFetchRoomMembers,
  servFetchRoomMissions,
} from '@/services/rooms/rooms-services';
import type {
  RoomDetailResponse,
  RoomMemberResponse,
  RoomMissionResponse,
} from '@/services/rooms/rooms-types';
import { ApiError } from '@/shared/api/api-fetch';
import { Toast } from '@/shared/ui/toast';
import { useToastStore } from '@/shared/ui/toast/toast-store';

import { GroupSharePage } from './GroupSharePage';
import { shareCardImage } from './share-image';

vi.mock('./share-image', () => ({ shareCardImage: vi.fn() }));
vi.mock('@/services/rooms/rooms-services', () => ({
  servFetchRoomDetail: vi.fn(),
  servFetchRoomMissions: vi.fn(),
  servFetchRoomMembers: vi.fn(),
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

function member(memberId: string, nickname: string, isMe = false): RoomMemberResponse {
  return {
    memberId,
    nickname,
    profileImageUrl: null,
    uploadedToday: false,
    uploadedAt: null,
    joinedAt: '2026-11-01T00:00:00Z',
    isMe,
  };
}

function photo(
  photoId: string,
  author: { memberId: string; nickname: string },
  overrides: Partial<RoomPhotoResponse> = {},
): RoomPhotoResponse {
  return {
    photoId,
    author: { ...author, profileImageUrl: null },
    caption: null,
    thumbnailUrl: `https://cdn.example.com/${photoId}.jpg`,
    originalUrl: null,
    isOpen: true,
    isMine: false,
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

/** 공유 카드가 그려질 때까지 기다립니다. */
async function renderLoadedShare() {
  renderShare('/groups/r-1/share/2026-11-26');
  await screen.findByText('회사 동기');
}

beforeEach(() => {
  vi.mocked(servFetchRoomDetail).mockResolvedValue(ROOM);
  vi.mocked(servFetchRoomMissions).mockResolvedValue([TODAY, LOCKED_DAY]);
  vi.mocked(servFetchRoomMembers).mockResolvedValue([
    member('me', '셀린', true),
    member('yuri', '유리'),
    member('minji', '민지'),
  ]);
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
  it('공유 카드에 그룹 이름, 단어, 날짜와 그날의 사진 칸을 보여 준다', async () => {
    await renderLoadedShare();

    expect(servFetchRoomPhotos).toHaveBeenCalledWith('r-1', '2026-11-26', expect.anything());
    expect(screen.getByRole('heading', { level: 2 })).toHaveTextContent('하늘');
    expect(screen.getByText('11. 26 (목)')).toBeInTheDocument();
    // 나와 사진을 올린 유리, 아직 안 올린 민지
    const cells = within(screen.getByRole('list')).getAllByRole('listitem');
    expect(cells).toHaveLength(3);
    expect(screen.getByRole('figure', { name: '나의 사진' })).toBeInTheDocument();
    expect(screen.getByText('유리')).toBeInTheDocument();
    expect(screen.getByText('민지')).toBeInTheDocument();
  });

  it('공유하기를 누르면 카드를 이미지로 만들어 공유한다', async () => {
    const user = userEvent.setup();
    await renderLoadedShare();

    await user.click(screen.getByRole('button', { name: '공유하기' }));

    expect(shareCardImage).toHaveBeenCalledWith(
      expect.any(HTMLElement),
      'omica-r-1-2026-11-26.png',
    );
  });

  it('공유창을 닫으면 아무것도 알리지 않는다', async () => {
    vi.mocked(shareCardImage).mockRejectedValue(new DOMException('', 'AbortError'));
    const user = userEvent.setup();
    await renderLoadedShare();

    await user.click(screen.getByRole('button', { name: '공유하기' }));

    expect(screen.getByRole('status')).toBeEmptyDOMElement();
  });

  it('이미지를 못 만들면 토스트로 알린다', async () => {
    vi.mocked(shareCardImage).mockRejectedValue(new Error('실패'));
    const user = userEvent.setup();
    await renderLoadedShare();

    await user.click(screen.getByRole('button', { name: '공유하기' }));

    expect(screen.getByRole('status')).toHaveTextContent('이미지를 만들지 못했어요');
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

  it('읽지 못하면 알리고, 다시 시도하면 공유 카드를 보여 준다', async () => {
    const user = userEvent.setup();
    vi.mocked(servFetchRoomPhotos).mockRejectedValueOnce(new ApiError(500, ''));
    renderShare('/groups/r-1/share/2026-11-26');

    await user.click(await screen.findByRole('button', { name: '다시 시도' }));

    expect(await screen.findByText('회사 동기')).toBeInTheDocument();
  });
});
