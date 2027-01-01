import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes, useLocation, useNavigate } from 'react-router';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { servFetchChatUnreadCount } from '@/services/chat/chat-services';
import { servFetchRoomPhotos } from '@/services/photos/photo-services';
import type { RoomPhotoResponse } from '@/services/photos/photo-types';
import {
  servFetchRoomDetail,
  servFetchRoomMembers,
  servFetchRoomMissions,
  servSetRoomFavorite,
} from '@/services/rooms/rooms-services';
import type {
  RoomDetailResponse,
  RoomMemberResponse,
  RoomMissionResponse,
} from '@/services/rooms/rooms-types';
import { ApiError } from '@/shared/api/api-fetch';
import { Toast } from '@/shared/ui/toast';
import { useToastStore } from '@/shared/ui/toast/toast-store';

import { GroupDetailPage } from './GroupDetailPage';

vi.mock('@/services/rooms/rooms-services', () => ({
  servFetchRoomDetail: vi.fn(),
  servFetchRoomMissions: vi.fn(),
  servFetchRoomMembers: vi.fn(),
  servSetRoomFavorite: vi.fn(),
}));
vi.mock('@/services/chat/chat-services', () => ({ servFetchChatUnreadCount: vi.fn() }));
vi.mock('@/services/photos/photo-services', () => ({ servFetchRoomPhotos: vi.fn() }));
vi.mock('@/services/rooms/use-room-realtime', () => ({ useRoomRealtime: vi.fn() }));

const ROOM: RoomDetailResponse = {
  roomId: 'r-1',
  name: '대학 동기',
  emoji: '🐣',
  myNickname: '셀린',
  memberCount: 3,
  maxMembers: 10,
  isFavorite: true,
  joinedAt: '2026-11-01T00:00:00Z',
  createdAt: '2026-11-01T00:00:00Z',
};

const TODAY: RoomMissionResponse = {
  dailyMissionId: 3,
  missionDate: '2026-11-26',
  word: '하늘',
  participantCount: 1,
  isToday: true,
  uploadedByMe: false,
};
const EMPTY_DAY: RoomMissionResponse = {
  dailyMissionId: 2,
  missionDate: '2026-11-25',
  word: '붕어빵',
  participantCount: 0,
  isToday: false,
  uploadedByMe: false,
};
const PAST_DAY: RoomMissionResponse = {
  dailyMissionId: 1,
  missionDate: '2026-11-24',
  word: '가위바위보',
  participantCount: 2,
  isToday: false,
  uploadedByMe: true,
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

const MEMBERS = [member('me', '셀린', true), member('sangeun', '상은'), member('yujin', '유진')];
const ME = { memberId: 'me', nickname: '셀린' };
const SANGEUN = { memberId: 'sangeun', nickname: '상은' };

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

/** 오늘은 상은만 올렸고(내가 안 올려 가려짐), 지난 가위바위보 날은 나와 상은이 올렸습니다. */
function serveRoom({
  today = TODAY,
  isFavorite = true,
  unreadCount = 0,
}: { today?: RoomMissionResponse; isFavorite?: boolean; unreadCount?: number } = {}) {
  vi.mocked(servFetchChatUnreadCount).mockResolvedValue({ unreadCount });
  vi.mocked(servFetchRoomDetail).mockResolvedValue({ ...ROOM, isFavorite });
  vi.mocked(servFetchRoomMissions).mockResolvedValue([today, EMPTY_DAY, PAST_DAY]);
  vi.mocked(servFetchRoomMembers).mockResolvedValue(MEMBERS);
  vi.mocked(servFetchRoomPhotos).mockImplementation((_roomId, date) => {
    if (date === TODAY.missionDate) {
      return Promise.resolve({
        content: today.uploadedByMe
          ? [photo('p-me', ME, { isMine: true }), photo('p-sangeun', SANGEUN)]
          : [photo('p-sangeun', SANGEUN, { isOpen: false })],
      });
    }
    if (date === PAST_DAY.missionDate) {
      return Promise.resolve({
        content: [photo('p-old-me', ME, { isMine: true }), photo('p-old', SANGEUN)],
      });
    }
    return Promise.resolve({ content: [] });
  });
}

function CurrentPath() {
  const navigate = useNavigate();
  return (
    <>
      <p>현재 경로: {useLocation().pathname}</p>
      <button type="button" onClick={() => void navigate(-1)}>
        이전 화면
      </button>
    </>
  );
}

function renderDetail(previousPath?: string) {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  });
  const entries = previousPath ? [previousPath, '/groups/r-1'] : ['/groups/r-1'];
  render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter initialEntries={entries} initialIndex={entries.length - 1}>
        <Routes>
          <Route path="/groups/:groupId" element={<GroupDetailPage />} />
          <Route path="*" element={<CurrentPath />} />
        </Routes>
        <Toast />
      </MemoryRouter>
    </QueryClientProvider>,
  );
}

describe('GroupDetailPage', () => {
  afterEach(() => {
    vi.resetAllMocks();
    useToastStore.setState({ isOpen: false, message: '' });
  });

  it('주소의 그룹을 읽어 제목에 이름과 켜진 즐겨찾기 별을 보여 준다', async () => {
    serveRoom();
    renderDetail();

    expect(await screen.findByRole('heading', { level: 1 })).toHaveTextContent('대학 동기');
    expect(servFetchRoomDetail).toHaveBeenCalledWith('r-1', expect.anything());
    expect(screen.getByRole('button', { name: '즐겨찾기' })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
  });

  it('안 읽은 채팅이 있으면 채팅 버튼에 알리고, 누르면 그룹 채팅으로 간다', async () => {
    const user = userEvent.setup();
    serveRoom({ unreadCount: 2 });
    renderDetail();

    await user.click(await screen.findByRole('button', { name: '그룹 채팅, 안 읽은 메시지 있음' }));

    expect(screen.getByText('현재 경로: /groups/r-1/chat')).toBeInTheDocument();
  });

  it('즐겨찾기가 아니면 빈 별이고, 누르면 즐겨찾기에 넣고 별이 켜진다', async () => {
    const user = userEvent.setup();
    serveRoom({ isFavorite: false });
    vi.mocked(servSetRoomFavorite).mockResolvedValue(undefined);
    renderDetail();

    const star = await screen.findByRole('button', { name: '즐겨찾기' });
    expect(star).toHaveAttribute('aria-pressed', 'false');
    await user.click(star);

    expect(servSetRoomFavorite).toHaveBeenCalledWith('r-1', true);
    expect(screen.getByRole('button', { name: '즐겨찾기' })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
  });

  it('즐겨찾기인 그룹에서 별을 누르면 즐겨찾기에서 뺀다', async () => {
    const user = userEvent.setup();
    serveRoom({ isFavorite: true });
    vi.mocked(servSetRoomFavorite).mockResolvedValue(undefined);
    renderDetail();

    await user.click(await screen.findByRole('button', { name: '즐겨찾기' }));

    expect(servSetRoomFavorite).toHaveBeenCalledWith('r-1', false);
    expect(screen.getByRole('button', { name: '즐겨찾기' })).toHaveAttribute(
      'aria-pressed',
      'false',
    );
  });

  it('즐겨찾기를 바꾸지 못하면 별을 원래대로 돌린다', async () => {
    const user = userEvent.setup();
    serveRoom({ isFavorite: false });
    vi.mocked(servSetRoomFavorite).mockRejectedValue(new ApiError(500, ''));
    renderDetail();

    await user.click(await screen.findByRole('button', { name: '즐겨찾기' }));

    await waitFor(() =>
      expect(screen.getByRole('button', { name: '즐겨찾기' })).toHaveAttribute(
        'aria-pressed',
        'false',
      ),
    );
    expect(servSetRoomFavorite).toHaveBeenCalledWith('r-1', true);
  });

  it('오늘 내가 안 올렸으면 촬영하기 칸이 맨 앞이고, 친구 사진이 가려지고, 안 올린 친구 칸이 있다', async () => {
    serveRoom();
    renderDetail();

    expect(await screen.findByRole('figure', { name: '상은의 가려진 사진' })).toBeInTheDocument();
    const items = screen.getAllByRole('listitem');
    expect(items[0]).toHaveTextContent('촬영하기');
    expect(items[2]).toHaveTextContent('유진');
  });

  it('오늘 내가 올렸으면 내 사진이 맨 앞이고 친구 사진이 열린다', async () => {
    serveRoom({ today: { ...TODAY, uploadedByMe: true, participantCount: 2 } });
    renderDetail();

    expect(await screen.findByRole('figure', { name: '나의 사진' })).toBeInTheDocument();
    expect(screen.getByRole('figure', { name: '상은의 사진' })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /촬영하기/ })).not.toBeInTheDocument();
  });

  it('오늘 안 올렸는데 공유를 누르면 아직 잠긴 그룹이라고 알린다', async () => {
    const user = userEvent.setup();
    serveRoom();
    renderDetail();

    await user.click(await screen.findByRole('button', { name: '공유하기' }));

    expect(screen.getByRole('status')).toHaveTextContent('아직 잠긴 그룹이에요');
  });

  it('올린 날을 고르고 공유를 누르면 그날의 공유하기 화면으로 간다', async () => {
    const user = userEvent.setup();
    serveRoom();
    renderDetail();

    await user.click(await screen.findByRole('button', { name: /가위바위보/ }));
    await user.click(screen.getByRole('button', { name: '공유하기' }));

    expect(screen.getByText('현재 경로: /groups/r-1/share/2026-11-24')).toBeInTheDocument();
  });

  it('키워드는 과거부터 놓여 오늘이 맨 끝이고, 들어오면 오늘이 골라져 있다', async () => {
    serveRoom();
    renderDetail();

    const keywords = within(await screen.findByRole('group', { name: '미션 날짜' }));
    const [oldest, middle, today] = keywords.getAllByRole('button');
    expect(oldest).toHaveAccessibleName(/가위바위보/);
    expect(middle).toHaveAccessibleName(/붕어빵/);
    expect(today).toHaveAccessibleName(/하늘/);
    expect(keywords.getByRole('button', { pressed: true })).toHaveTextContent('하늘');
  });

  it('지난 날 사진 상세에 갔다가 뒤로 오면 그날이 그대로 보인다', async () => {
    const user = userEvent.setup();
    serveRoom();
    renderDetail('/groups');

    await user.click(await screen.findByRole('button', { name: /가위바위보/ }));
    await user.click(await screen.findByRole('button', { name: '상은의 사진 크게 보기' }));
    expect(screen.getByText('현재 경로: /groups/r-1/photos/2026-11-24/p-old')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: '이전 화면' }));

    expect(screen.getByRole('button', { pressed: true, name: /11\.24/ })).toHaveTextContent(
      '가위바위보',
    );
    expect(await screen.findAllByRole('figure')).toHaveLength(2);
  });

  it('날짜를 여러 번 바꿔도 뒤로 가기 한 번에 앞 화면으로 돌아간다', async () => {
    const user = userEvent.setup();
    serveRoom();
    renderDetail('/home');

    await user.click(await screen.findByRole('button', { name: /가위바위보/ }));
    await user.click(screen.getByRole('button', { name: /붕어빵/ }));
    await user.click(screen.getByRole('button', { name: '뒤로 가기' }));

    expect(screen.getByText('현재 경로: /home')).toBeInTheDocument();
  });

  it('주소로 바로 들어와 날짜를 바꿨어도 뒤로 가기가 그룹 리스트로 간다', async () => {
    const user = userEvent.setup();
    serveRoom();
    renderDetail();

    await user.click(await screen.findByRole('button', { name: /가위바위보/ }));
    await user.click(screen.getByRole('button', { name: /붕어빵/ }));
    await user.click(screen.getByRole('button', { name: '뒤로 가기' }));

    expect(screen.getByText('현재 경로: /groups')).toBeInTheDocument();
  });

  it('키워드를 누르면 그날 사진으로 바뀐다', async () => {
    const user = userEvent.setup();
    serveRoom();
    renderDetail();

    await user.click(await screen.findByRole('button', { name: /가위바위보/ }));

    expect(screen.getByRole('button', { name: /가위바위보/ })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    expect(screen.getByRole('region', { name: '가위바위보' })).toBeInTheDocument();
    expect(await screen.findAllByRole('figure')).toHaveLength(2);
    expect(servFetchRoomPhotos).toHaveBeenCalledWith('r-1', '2026-11-24', expect.anything());
  });

  it('아무도 안 올린 날을 고르면 참여한 멤버가 없다고 알린다', async () => {
    const user = userEvent.setup();
    serveRoom();
    renderDetail();

    await user.click(await screen.findByRole('button', { name: /붕어빵/ }));

    expect(await screen.findByText('참여한 멤버가 없어요')).toBeInTheDocument();
    expect(screen.queryByRole('listitem')).not.toBeInTheDocument();
  });

  it('사진 칸을 누르면 그날 그 사진 id의 상세로 간다', async () => {
    const user = userEvent.setup();
    serveRoom({ today: { ...TODAY, uploadedByMe: true, participantCount: 2 } });
    renderDetail();

    await user.click(await screen.findByRole('button', { name: '상은의 사진 크게 보기' }));

    expect(
      screen.getByText('현재 경로: /groups/r-1/photos/2026-11-26/p-sangeun'),
    ).toBeInTheDocument();
  });

  it('촬영하기를 누르면 카메라로 간다', async () => {
    const user = userEvent.setup();
    serveRoom();
    renderDetail();

    await user.click(await screen.findByRole('button', { name: /촬영하기/ }));

    expect(screen.getByText('현재 경로: /camera')).toBeInTheDocument();
  });

  it('설정 아이콘을 누르면 그 그룹의 설정으로 간다', async () => {
    const user = userEvent.setup();
    serveRoom();
    renderDetail();

    await user.click(await screen.findByRole('button', { name: '그룹 설정' }));

    expect(screen.getByText('현재 경로: /groups/r-1/settings')).toBeInTheDocument();
  });

  it('앞 화면에서 들어왔으면 뒤로 가기가 그 화면으로 돌아간다', async () => {
    const user = userEvent.setup();
    serveRoom();
    renderDetail('/home');

    await screen.findByRole('heading', { level: 1 });
    await user.click(screen.getByRole('button', { name: '뒤로 가기' }));

    expect(screen.getByText('현재 경로: /home')).toBeInTheDocument();
  });

  it('주소로 바로 들어왔으면 뒤로 가기가 그룹 리스트로 간다', async () => {
    const user = userEvent.setup();
    serveRoom();
    renderDetail();

    await screen.findByRole('heading', { level: 1 });
    await user.click(screen.getByRole('button', { name: '뒤로 가기' }));

    expect(screen.getByText('현재 경로: /groups')).toBeInTheDocument();
  });

  it('내 그룹이 아니면 찾을 수 없다고 알린다', async () => {
    serveRoom();
    vi.mocked(servFetchRoomDetail).mockRejectedValue(
      new ApiError(403, '', { code: 'NOT_ROOM_MEMBER' }),
    );
    renderDetail();

    expect(await screen.findByText('그룹을 찾을 수 없어요')).toBeInTheDocument();
  });

  it('서버 오류로 읽지 못하면 다시 시도할 수 있다', async () => {
    const user = userEvent.setup();
    serveRoom();
    vi.mocked(servFetchRoomMissions).mockRejectedValueOnce(new ApiError(500, ''));
    renderDetail();

    await user.click(await screen.findByRole('button', { name: '다시 시도' }));

    expect(await screen.findByRole('heading', { level: 1 })).toHaveTextContent('대학 동기');
  });
});
