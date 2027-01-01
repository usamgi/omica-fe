import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Link, MemoryRouter, Route, Routes, useLocation, useNavigate } from 'react-router';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { servCreateBlock } from '@/services/blocks/block-services';
import {
  servFetchChatMessages,
  servFetchChatUnreadCount,
  servLeaveChat,
  servReadChat,
  servSendChatMessage,
} from '@/services/chat/chat-services';
import type { ChatMessageResponse, ChatPageResponse } from '@/services/chat/chat-types';
import { servCreateReport } from '@/services/reports/report-services';
import { ApiError } from '@/shared/api/api-fetch';
import { toKstDayKey } from '@/shared/lib/date';
import { Toast } from '@/shared/ui/toast';
import { useToastStore } from '@/shared/ui/toast/toast-store';

import { GroupChatPage } from './GroupChatPage';

vi.mock('@/services/chat/chat-services', () => ({
  servFetchChatMessages: vi.fn(),
  servFetchChatUnreadCount: vi.fn(),
  servLeaveChat: vi.fn(),
  servReadChat: vi.fn(),
  servSendChatMessage: vi.fn(),
}));
vi.mock('@/services/rooms/rooms-services', () => ({
  servFetchRoomMissions: vi.fn().mockResolvedValue([]),
}));
vi.mock('@/services/blocks/block-services', () => ({ servCreateBlock: vi.fn() }));
vi.mock('@/services/reports/report-services', () => ({ servCreateReport: vi.fn() }));

const YUJIN = { memberId: 'yujin', nickname: '유진', profileImageUrl: null };
const SANGEUN = { memberId: 'sangeun', nickname: '상은', profileImageUrl: null };
const TODAY = toKstDayKey(Date.now());

function message(
  messageId: number,
  overrides: Partial<ChatMessageResponse> = {},
): ChatMessageResponse {
  return {
    messageId,
    type: 'TEXT',
    sender: YUJIN,
    mine: false,
    content: `메시지 ${messageId}`,
    photo: null,
    photoDeleted: false,
    locked: false,
    deleted: false,
    createdAt: new Date().toISOString(),
    ...overrides,
  };
}

function photoOf(missionDate: string) {
  return {
    photoId: 'p-1',
    roomPhotoId: 55,
    ownerId: 'sangeun',
    ownerName: '상은',
    thumbnailUrl: 'https://cdn.example.com/p-1.jpg',
    missionDate,
  };
}

function serve(messages: ChatMessageResponse[], overrides: Partial<ChatPageResponse> = {}) {
  const base: ChatPageResponse = {
    roomName: '우3기',
    memberCount: 4,
    messages,
    days: [{ date: TODAY, keyword: '하늘' }],
    lastReadMessageId: null,
    unreadCount: 0,
    todayLocked: false,
    hasPrevious: false,
    hasNext: false,
    ...overrides,
  };
  vi.mocked(servFetchChatMessages).mockImplementation((_roomId, { afterId }) =>
    Promise.resolve(afterId === undefined ? base : { ...base, messages: [] }),
  );
  return base;
}

function CurrentPath() {
  const navigate = useNavigate();
  return (
    <>
      <p>현재 경로: {useLocation().pathname}</p>
      <button type="button" onClick={() => void navigate(-1)}>
        돌아가기
      </button>
      <Link to="/groups/r-1/chat">새로 들어가기</Link>
    </>
  );
}

/** `[data-message-id]` 줄이 화면(0~800px)의 어디에 있는지 정합니다. */
function placeRows(rows: Record<number, { top: number; bottom: number }>) {
  vi.spyOn(Element.prototype, 'getBoundingClientRect').mockImplementation(function (this: Element) {
    const { top, bottom } = rows[Number(this.getAttribute('data-message-id'))] ?? {
      top: 0,
      bottom: 800,
    };
    return new DOMRect(0, top, 402, bottom - top);
  });
}

function scrollerOf(text: string) {
  return screen.getByText(text).closest('.overflow-y-auto')!;
}

function renderChat(path = '/groups/r-1/chat') {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  });
  return render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter initialEntries={[path]}>
        <Routes>
          <Route path="/groups/:groupId/chat" element={<GroupChatPage />} />
          <Route path="*" element={<CurrentPath />} />
        </Routes>
        <Toast />
      </MemoryRouter>
    </QueryClientProvider>,
  );
}

async function openMenu(text: string) {
  fireEvent.contextMenu(await screen.findByText(text));
  return screen.getByRole('menu');
}

describe('GroupChatPage', () => {
  beforeEach(() => {
    vi.mocked(servFetchChatUnreadCount).mockResolvedValue({ unreadCount: 0 });
    vi.mocked(servLeaveChat).mockResolvedValue(undefined);
    vi.mocked(servReadChat).mockResolvedValue(undefined);
  });
  afterEach(() => {
    vi.restoreAllMocks();
    vi.clearAllMocks();
    useToastStore.setState({ isOpen: false, message: '' });
  });

  it('그룹 이름과 멤버 수, 안 읽은 메시지 위의 선을 보여 준다', async () => {
    serve([message(1), message(2)], { lastReadMessageId: 1, unreadCount: 1 });
    renderChat();

    expect(await screen.findByText('여기까지 읽었어요')).toBeInTheDocument();
    expect(screen.getByText('우3기')).toBeInTheDocument();
    expect(screen.getByText('멤버 4명')).toBeInTheDocument();
  });

  it('대화가 없으면 빈 안내를 보여 준다', async () => {
    serve([]);
    renderChat();

    expect(await screen.findByText('아직 나눈 대화가 없어요')).toBeInTheDocument();
  });

  it('화면에 보인 마지막 메시지까지 읽었다고 알린다', async () => {
    serve([message(1), message(2)]);
    renderChat();

    await waitFor(() => expect(servReadChat).toHaveBeenCalledWith('r-1', 2));
  });

  it('윗부분만 보인 메시지는 읽은 것으로 알리지 않는다', async () => {
    placeRows({ 1: { top: 600, bottom: 700 }, 2: { top: 750, bottom: 850 } });
    serve([message(1), message(2)]);
    renderChat();

    await waitFor(() => expect(servReadChat).toHaveBeenCalledWith('r-1', 1));
    expect(servReadChat).not.toHaveBeenCalledWith('r-1', 2);
  });

  it('화면보다 긴 메시지는 아래 끝까지 보면 읽은 것으로 알린다', async () => {
    placeRows({ 1: { top: -400, bottom: 780 } });
    serve([message(1)]);
    renderChat();

    await waitFor(() => expect(servReadChat).toHaveBeenCalledWith('r-1', 1));
  });

  describe('사진 상세에 다녀올 때', () => {
    const photoMessage = message(1, { type: 'PHOTO', content: null, photo: photoOf(TODAY) });

    async function openPhotoAt(scrollTop: number) {
      const user = userEvent.setup();
      renderChat();
      const photo = await screen.findByRole('button', { name: /사진/ });
      scrollerOf('메시지 2').scrollTop = scrollTop;
      await user.click(photo);
      return user;
    }

    it('뒤로 오면 보던 자리에서 열고, 그사이 바뀐 대화를 반영한다', async () => {
      const base = serve([photoMessage, message(2), message(3)]);
      const user = await openPhotoAt(120);
      let answer: (page: ChatPageResponse) => void = () => undefined;
      vi.mocked(servFetchChatMessages).mockImplementation(
        () => new Promise((resolve) => (answer = resolve)),
      );

      await user.click(screen.getByRole('button', { name: '돌아가기' }));

      expect(screen.getByText('메시지 3')).toBeInTheDocument();
      expect(scrollerOf('메시지 2').scrollTop).toBe(120);
      expect(servFetchChatMessages).toHaveBeenLastCalledWith(
        'r-1',
        { afterId: 0 },
        expect.anything(),
      );

      answer({ ...base, messages: [photoMessage, message(2), message(4)] });
      expect(await screen.findByText('메시지 4')).toBeInTheDocument();
      expect(screen.queryByText('메시지 3')).not.toBeInTheDocument();
    });

    it('새로 들어오면 처음부터 다시 읽는다', async () => {
      serve([photoMessage, message(2)]);
      const user = await openPhotoAt(120);
      vi.mocked(servFetchChatMessages).mockClear();

      await user.click(screen.getByRole('link', { name: '새로 들어가기' }));

      await screen.findByText('메시지 2');
      expect(servFetchChatMessages).toHaveBeenCalledWith('r-1', {}, expect.anything());
      expect(scrollerOf('메시지 2').scrollTop).not.toBe(120);
    });
  });

  describe('최신 메시지로 이동 버튼', () => {
    const button = () => screen.queryByRole('button', { name: /^최신 메시지로 이동/ });

    /** 맨 아래에서 `distance`(px)만큼 올린 자리로 옮깁니다. */
    function scrollUpBy(scroller: Element, distance: number) {
      Object.defineProperties(scroller, {
        scrollHeight: { configurable: true, value: 2000 },
        clientHeight: { configurable: true, value: 800 },
      });
      scroller.scrollTop = 1200 - distance;
      fireEvent.scroll(scroller);
    }

    it('한 화면 넘게 올리면 나타나고, 맨 아래에 닿을 때까지 남는다', async () => {
      serve([message(1), message(2)]);
      renderChat();
      await screen.findByText('메시지 2');
      const scroller = scrollerOf('메시지 2');

      scrollUpBy(scroller, 800);
      expect(button()).not.toBeInTheDocument();
      scrollUpBy(scroller, 801);
      expect(button()).toHaveAccessibleName('최신 메시지로 이동');
      scrollUpBy(scroller, 50);
      expect(button()).toBeInTheDocument();
      scrollUpBy(scroller, 0);
      expect(button()).not.toBeInTheDocument();
    });

    it('누르면 맨 아래로 내려가며 사라진다', async () => {
      const user = userEvent.setup();
      serve([message(1), message(2)]);
      renderChat();
      await screen.findByText('메시지 2');
      const scroller = scrollerOf('메시지 2');
      scrollUpBy(scroller, 900);

      await user.click(button()!);
      expect(scroller.scrollTop).toBe(2000);
      expect(button()).not.toBeInTheDocument();
    });

    it('아래에 안 읽은 메시지가 있으면 조금만 올려도 알리고, 내 메시지뿐이면 알리지 않는다', async () => {
      placeRows({ 1: { top: 600, bottom: 700 }, 2: { top: 900, bottom: 950 } });
      serve([message(1), message(2)]);
      const { unmount } = renderChat();
      await screen.findByText('메시지 2');
      scrollUpBy(scrollerOf('메시지 2'), 200);
      expect(button()).toHaveAccessibleName('최신 메시지로 이동, 안 읽은 메시지 있음');
      unmount();

      serve([message(1), message(2, { mine: true })]);
      renderChat();
      await screen.findByText('메시지 2');
      scrollUpBy(scrollerOf('메시지 2'), 200);
      expect(button()).not.toBeInTheDocument();
      scrollUpBy(scrollerOf('메시지 2'), 900);
      expect(button()).toHaveAccessibleName('최신 메시지로 이동');
    });

    it('아래에 더 읽을 대화가 있으면 누를 때 이어 읽는다', async () => {
      const user = userEvent.setup();
      const base = serve([message(1)], { hasNext: true });
      vi.mocked(servFetchChatMessages).mockImplementation((_roomId, { afterId }) =>
        Promise.resolve(
          afterId === undefined ? base : { ...base, messages: [message(2)], hasNext: false },
        ),
      );
      renderChat();
      await screen.findByText('메시지 1');
      scrollUpBy(scrollerOf('메시지 1'), 900);

      await user.click(button()!);

      expect(await screen.findByText('메시지 2')).toBeInTheDocument();
      expect(button()).not.toBeInTheDocument();
    });
  });

  it('화면을 떠나면 서버에 알린다', async () => {
    serve([message(1)]);
    const { unmount } = renderChat();
    await screen.findByText('메시지 1');

    unmount();

    expect(servLeaveChat).toHaveBeenCalledWith('r-1');
  });

  it('사진에서 들어오면 그 사진의 대화부터 읽는다', async () => {
    serve([message(1, { type: 'REPLY', photo: photoOf(TODAY) })]);
    renderChat('/groups/r-1/chat?photo=55');

    expect(await screen.findByText('메시지 1')).toBeInTheDocument();
    expect(servFetchChatMessages).toHaveBeenCalledExactlyOnceWith(
      'r-1',
      { roomPhotoId: 55 },
      expect.anything(),
    );
  });

  it('그 사진에 보이는 대화가 없으면 읽던 곳부터 연다', async () => {
    const base = serve([message(1)]);
    vi.mocked(servFetchChatMessages).mockImplementation((_roomId, { roomPhotoId }) =>
      roomPhotoId === undefined
        ? Promise.resolve(base)
        : Promise.reject(new ApiError(404, '', { code: 'RESOURCE_NOT_FOUND' })),
    );
    renderChat('/groups/r-1/chat?photo=55');

    expect(await screen.findByText('메시지 1')).toBeInTheDocument();
  });

  it('맨 위에서는 앞선 대화를 읽어 위에 붙인다', async () => {
    const base = serve([message(31)], { hasPrevious: true });
    vi.mocked(servFetchChatMessages).mockImplementation((_roomId, { beforeId }) =>
      Promise.resolve(
        beforeId === undefined ? base : { ...base, messages: [message(30)], hasPrevious: false },
      ),
    );
    renderChat();

    expect(await screen.findByText('메시지 30')).toBeInTheDocument();
    expect(servFetchChatMessages).toHaveBeenCalledWith('r-1', { beforeId: 31 });
  });

  it('오늘 사진을 안 올렸으면 배너를 보이고, 가려진 사진을 누르면 촬영으로 간다', async () => {
    const user = userEvent.setup();
    serve([message(1, { type: 'PHOTO', content: null, locked: true, photo: photoOf(TODAY) })], {
      todayLocked: true,
    });
    renderChat();

    expect(await screen.findByText('사진을 올리면 대화가 보여요')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: '사진을 올리면 볼 수 있어요' }));

    expect(screen.getByText('현재 경로: /camera')).toBeInTheDocument();
  });

  it('지난 미션의 가려진 사진은 촬영이 아니라 사진 상세로 간다', async () => {
    const user = userEvent.setup();
    serve([
      message(1, { type: 'PHOTO', content: null, locked: true, photo: photoOf('2026-01-02') }),
    ]);
    renderChat();

    await user.click(await screen.findByRole('button', { name: '상은의 가려진 사진' }));

    expect(screen.getByText('현재 경로: /groups/r-1/photos/2026-01-02/p-1')).toBeInTheDocument();
  });

  it('그룹에 들어오기 전 사진의 댓글은 안내만 보이고 누를 수 없다', async () => {
    serve([
      message(1, {
        type: 'REPLY',
        content: null,
        locked: true,
        photo: { ...photoOf('2026-01-02'), thumbnailUrl: null },
      }),
    ]);
    renderChat();

    expect(
      await screen.findByRole('button', { name: '입장하기 전 사진의 메시지예요' }),
    ).toBeDisabled();
    expect(screen.getByRole('button', { name: '상은의 볼 수 없는 사진' })).toBeDisabled();
  });

  it('글을 써야 보낼 수 있고, 보내면 입력창을 비우고 보낸 글이 대화에 붙는다', async () => {
    const user = userEvent.setup();
    const base = serve([message(1)]);
    vi.mocked(servSendChatMessage).mockImplementation((_roomId, content) => {
      const sent = message(2, { mine: true, content });
      vi.mocked(servFetchChatMessages).mockResolvedValue({ ...base, messages: [sent] });
      return Promise.resolve(sent);
    });
    renderChat();
    const input = await screen.findByRole('textbox', { name: '메시지' });
    expect(screen.getByRole('button', { name: '보내기' })).toBeDisabled();

    await user.type(input, ' 토요일 좋아 ');
    await user.click(screen.getByRole('button', { name: '보내기' }));

    expect(servSendChatMessage).toHaveBeenCalledWith('r-1', '토요일 좋아');
    expect(input).toHaveValue('');
    expect(await screen.findByText('토요일 좋아')).toBeInTheDocument();
  });

  it('보내지 못하면 쓴 글을 입력창에 되돌린다', async () => {
    const user = userEvent.setup();
    serve([message(1)]);
    vi.mocked(servSendChatMessage).mockRejectedValue(
      new ApiError(0, '', { code: 'NETWORK_ERROR' }),
    );
    renderChat();
    const input = await screen.findByRole('textbox', { name: '메시지' });

    await user.type(input, '토요일 좋아');
    await user.click(screen.getByRole('button', { name: '보내기' }));

    await waitFor(() => expect(input).toHaveValue('토요일 좋아'));
  });

  it('꾹 눌러 신고하면 확인한 뒤 채팅 메시지로 신고한다', async () => {
    const user = userEvent.setup();
    serve([message(7)]);
    vi.mocked(servCreateReport).mockResolvedValue({ alreadyReported: false });
    renderChat();

    await user.click(
      within(await openMenu('메시지 7')).getByRole('menuitem', { name: '신고하기' }),
    );
    await user.click(screen.getByRole('button', { name: '신고' }));

    expect(servCreateReport).toHaveBeenCalledWith(
      { targetType: 'CHAT_MESSAGE', roomId: 'r-1', targetId: '7' },
      expect.anything(),
    );
  });

  it('차단하면 그 사람의 메시지를 대화에서 뺀다', async () => {
    const user = userEvent.setup();
    serve([message(1), message(2, { sender: SANGEUN })]);
    vi.mocked(servCreateBlock).mockResolvedValue(undefined);
    renderChat();

    await user.click(
      within(await openMenu('메시지 2')).getByRole('menuitem', { name: '차단하기' }),
    );
    await user.click(screen.getByRole('button', { name: '차단' }));

    await waitFor(() => expect(screen.queryByText('메시지 2')).not.toBeInTheDocument());
    expect(servCreateBlock).toHaveBeenCalledWith('sangeun', expect.anything());
    expect(screen.getByText('메시지 1')).toBeInTheDocument();
  });

  it('내 메시지는 꾹 눌러도 메뉴가 없다', async () => {
    serve([message(1, { mine: true })]);
    renderChat();

    fireEvent.contextMenu(await screen.findByText('메시지 1'));

    expect(screen.queryByRole('menu')).not.toBeInTheDocument();
  });
});
