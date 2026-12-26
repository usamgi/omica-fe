import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes, useLocation } from 'react-router';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { servCreateBlock } from '@/services/blocks/block-services';
import {
  servCreateComment,
  servCreateReaction,
  servDeleteComment,
  servDeleteReaction,
  servDeleteRoomPhoto,
  servFetchPhotoComments,
  servMoveReaction,
} from '@/services/photos/photo-services';
import { servCreateReport } from '@/services/reports/report-services';
import { ApiError } from '@/shared/api/api-fetch';
import { recentEmojiStorage } from '@/shared/stores/recent-emoji-storage';

import { GroupPhotoDetailPage } from './GroupPhotoDetailPage';
import { getMockGroupPhotos } from './mock/group-photos';

/** 서버 대신 가짜 그룹 사진을 돌려준다. 테스트마다 읽는 중이나 실패로 바꿀 수 있다. */
const dataState = vi.hoisted(() => ({ override: null as Record<string, unknown> | null }));

vi.mock('./use-group-photo-data', () => ({
  useGroupPhotoData: (groupId: string, date: string) =>
    dataState.override ?? {
      data: getMockGroupPhotos(groupId, date),
      isPending: false,
      error: null,
    },
}));

vi.mock('@/services/photos/photo-services', () => ({
  servCreateReaction: vi.fn(),
  servMoveReaction: vi.fn(),
  servDeleteReaction: vi.fn(),
  servCreateComment: vi.fn(),
  servDeleteComment: vi.fn(),
  servFetchPhotoComments: vi.fn(),
  servDeleteRoomPhoto: vi.fn(),
}));

vi.mock('@/services/blocks/block-services', () => ({ servCreateBlock: vi.fn() }));
vi.mock('@/services/reports/report-services', () => ({ servCreateReport: vi.fn() }));

const NETWORK_ERROR = new ApiError(0, '', { code: 'NETWORK_ERROR' });

/** 가짜 사진의 날짜(2026-11-26)가 오늘인 한국 시간 낮 */
const MISSION_DAY_NOON = new Date('2026-11-26T12:00:00+09:00');

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['Date'] });
  vi.setSystemTime(MISSION_DAY_NOON);
  vi.mocked(servCreateReaction)
    .mockReset()
    .mockResolvedValue({
      reactionId: 900,
      emoji: '🔥',
      posX: 0.5,
      posY: 0.5,
      member: { memberId: 'me', nickname: '나', profileImageUrl: null },
      createdAt: '2026-11-26T09:00:00Z',
      isMine: true,
    });
  vi.mocked(servMoveReaction).mockReset().mockResolvedValue(undefined);
  vi.mocked(servDeleteReaction).mockReset().mockResolvedValue(undefined);
  vi.mocked(servCreateComment)
    .mockReset()
    .mockImplementation((_room, _photo, content) =>
      Promise.resolve({
        commentId: 901,
        member: { memberId: 'me', nickname: '지우', profileImageUrl: null },
        content,
        createdAt: '2026-11-26T09:00:00Z',
        isMine: true,
      }),
    );
  vi.mocked(servDeleteComment).mockReset().mockResolvedValue(undefined);
  vi.mocked(servFetchPhotoComments).mockReset();
  vi.mocked(servDeleteRoomPhoto).mockReset().mockResolvedValue(undefined);
  vi.mocked(servCreateBlock).mockReset().mockResolvedValue(undefined);
  vi.mocked(servCreateReport).mockReset().mockResolvedValue({ alreadyReported: false });
});

afterEach(() => {
  dataState.override = null;
  recentEmojiStorage.clear();
  vi.useRealTimers();
});

function CurrentPath() {
  return <p>현재 경로: {useLocation().pathname}</p>;
}

/**
 * 그룹 상세에서 사진을 눌러 들어온 것처럼 그린다. `isDirect`면 주소로 바로 들어온 것이다.
 * 돌려주는 `refetch`는 서버에서 다시 읽은 것처럼 `dataState`로 다시 그린다.
 */
function renderPhoto(path: string, { isDirect = false } = {}) {
  const entries = isDirect ? [path] : ['/previous', path];
  const client = new QueryClient();
  const tree = () => (
    <QueryClientProvider client={client}>
      <MemoryRouter initialEntries={entries} initialIndex={entries.length - 1}>
        <Routes>
          <Route path="/groups/:groupId/photos/:date/:photoId" element={<GroupPhotoDetailPage />} />
          <Route path="*" element={<CurrentPath />} />
        </Routes>
      </MemoryRouter>
    </QueryClientProvider>
  );
  const { rerender } = render(tree());
  return { refetch: () => rerender(tree()) };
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

/** 지금 보이는 사진 카드. 옆 카드는 화면 낭독기에서 숨겨져 있다. */
function currentSlide() {
  return screen.getByRole('listitem');
}

describe('GroupPhotoDetailPage 서버에서 읽기', () => {
  it('그룹 사진을 읽는 동안에는 사진 대신 빈 화면을 보인다', () => {
    dataState.override = { data: undefined, isPending: true, error: null };

    renderPhoto('/groups/company/photos/2026-11-26/doyun');

    expect(screen.getByRole('main')).toHaveAttribute('aria-busy', 'true');
    expect(screen.queryByRole('region', { name: '사진' })).not.toBeInTheDocument();
  });

  it('읽기에 실패하면 서버가 준 코드로 에러 안내를 보인다', () => {
    dataState.override = {
      data: undefined,
      isPending: false,
      error: new ApiError(404, '', { code: 'PHOTO_DELETED' }),
    };

    renderPhoto('/groups/company/photos/2026-11-26/doyun');

    expect(screen.getByText('앗, 문제가 생겼어요')).toBeInTheDocument();
    expect(screen.getByText('PHOTO_DELETED')).toBeInTheDocument();
  });
});

describe('GroupPhotoDetailPage', () => {
  it('누른 사진부터 그룹 이름, 올린 사람, 한마디, 내 이모티콘 수를 보여 준다', () => {
    renderPhoto('/groups/company/photos/2026-11-26/doyun');

    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('회사 동기');
    expect(currentSlide()).toHaveTextContent('도윤');
    expect(currentSlide()).toHaveTextContent('오늘 하늘 진짜 맑다');
    expect(screen.getByText('내 이모티콘 1 / 5')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: '댓글 1개' })).toBeInTheDocument();
  });

  it('왼쪽으로 밀면 다음 사진으로 넘어가고, 한마디가 없으면 캡션을 그리지 않는다', async () => {
    renderPhoto('/groups/company/photos/2026-11-26/doyun');

    await swipe(300, 200);

    expect(currentSlide()).toHaveTextContent('가은');
    expect(currentSlide()).not.toHaveTextContent('오늘 하늘 진짜 맑다');
    expect(screen.getByText('내 이모티콘 0 / 5')).toBeInTheDocument();
  });

  it('이모티콘을 탭하면 사진에 붙고, 올린 사람에게 반응을 보냈다고 알린다', async () => {
    const user = userEvent.setup();
    renderPhoto('/groups/company/photos/2026-11-26/doyun');

    await user.click(screen.getByRole('button', { name: '🔥 붙이기' }));

    expect(await screen.findByRole('status')).toHaveTextContent('도윤님에게 반응을 보냈어요');
    expect(currentSlide()).toHaveTextContent('🔥');
    expect(screen.getByText('내 이모티콘 2 / 5')).toBeInTheDocument();
  });

  it('이모티콘을 서버에 저장하지 못하면 떼고 사진 위에 실패를 알린다', async () => {
    vi.mocked(servCreateReaction).mockRejectedValue(new ApiError(0, '', { code: 'NETWORK_ERROR' }));
    const user = userEvent.setup();
    renderPhoto('/groups/company/photos/2026-11-26/doyun');

    await user.click(screen.getByRole('button', { name: '🔥 붙이기' }));

    await waitFor(() =>
      expect(screen.getByRole('status')).toHaveTextContent('연결이 불안정해요. 다시 시도해 주세요'),
    );
    expect(screen.getByText('내 이모티콘 1 / 5')).toBeInTheDocument();
  });

  it('내 사진에 붙이면 나에게 반응을 보냈다고 알린다', async () => {
    const user = userEvent.setup();
    renderPhoto('/groups/company/photos/2026-11-26/me');

    await user.click(screen.getByRole('button', { name: '😂 붙이기' }));

    expect(await screen.findByRole('status')).toHaveTextContent('나에게 반응을 보냈어요');
  });

  it('내 이모티콘이 5개면 더 붙이지 않고 한도를 알린다', async () => {
    const user = userEvent.setup();
    renderPhoto('/groups/company/photos/2026-11-26/doyun');
    const fire = screen.getByRole('button', { name: '🔥 붙이기' });

    for (let i = 0; i < 4; i += 1) await user.click(fire);
    expect(screen.getByText('내 이모티콘 5 / 5')).toBeInTheDocument();

    await user.click(fire);

    expect(await screen.findByRole('status')).toHaveTextContent(
      '이모티콘은 한 사진에 5개까지 붙일 수 있어요',
    );
    expect(screen.getByText('내 이모티콘 5 / 5')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: '이모티콘 더보기' }));

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('남의 이모티콘을 꾹 누르면 붙인 사람을 보여 주고, 손을 떼면 감춘다', async () => {
    const user = userEvent.setup();
    renderPhoto('/groups/company/photos/2026-11-26/doyun');
    const thumb = within(currentSlide()).getByText('👍');

    await user.pointer({ keys: '[TouchA>]', target: thumb });

    expect(await screen.findByRole('tooltip')).toHaveTextContent('민지2시간 전');

    await user.pointer({ keys: '[/TouchA]', target: thumb });

    await waitFor(() => expect(screen.queryByRole('tooltip')).not.toBeInTheDocument());
  });

  it('내 이모티콘을 꾹 누르면 끌어서 옮길 수 있다고 알린다', async () => {
    renderPhoto('/groups/company/photos/2026-11-26/doyun');

    await userEvent.pointer({ keys: '[TouchA>]', target: within(currentSlide()).getByText('😍') });

    expect(await screen.findByRole('tooltip')).toHaveTextContent('지우30분 전 · 끌어서 옮기기');
  });

  it('남의 이모티콘은 끌어도 휴지통이 나오지 않는다', async () => {
    renderPhoto('/groups/company/photos/2026-11-26/doyun');
    const thumb = within(currentSlide()).getByText('👍');

    await userEvent.pointer([
      { keys: '[TouchA>]', target: thumb, coords: { clientX: 100, clientY: 100 } },
      { pointerName: 'TouchA', target: thumb, coords: { clientX: 100, clientY: 150 } },
    ]);

    expect(screen.queryByText('놓으면 지워져요')).not.toBeInTheDocument();
  });

  // jsdom은 화면 자리를 모두 0으로 내므로 휴지통 가운데가 (0, 0)이다
  it('내 이모티콘을 휴지통에 놓으면 지우고, 지웠다고 알린다', async () => {
    const user = userEvent.setup();
    renderPhoto('/groups/company/photos/2026-11-26/doyun');
    const heart = within(currentSlide()).getByText('😍');

    await user.pointer([
      { keys: '[TouchA>]', target: heart, coords: { clientX: 100, clientY: 100 } },
      { pointerName: 'TouchA', target: heart, coords: { clientX: 60, clientY: 60 } },
    ]);
    expect(screen.getByText('놓으면 지워져요')).toBeInTheDocument();

    await user.pointer([
      { pointerName: 'TouchA', target: heart, coords: { clientX: 0, clientY: 0 } },
      { keys: '[/TouchA]', target: heart, coords: { clientX: 0, clientY: 0 } },
    ]);

    await waitFor(() =>
      expect(screen.getByRole('status')).toHaveTextContent('이모티콘을 지웠어요'),
    );
    expect(within(currentSlide()).queryByText('😍')).not.toBeInTheDocument();
    expect(screen.getByText('내 이모티콘 0 / 5')).toBeInTheDocument();
    expect(screen.queryByText('놓으면 지워져요')).not.toBeInTheDocument();
  });

  it('내 이모티콘을 휴지통 밖에 놓으면 지우지 않는다', async () => {
    renderPhoto('/groups/company/photos/2026-11-26/doyun');
    const heart = within(currentSlide()).getByText('😍');

    await userEvent.pointer([
      { keys: '[TouchA>]', target: heart, coords: { clientX: 100, clientY: 100 } },
      { pointerName: 'TouchA', target: heart, coords: { clientX: 400, clientY: 400 } },
      { keys: '[/TouchA]', target: heart, coords: { clientX: 400, clientY: 400 } },
    ]);

    expect(within(currentSlide()).getByText('😍')).toBeInTheDocument();
    expect(screen.getByText('내 이모티콘 1 / 5')).toBeInTheDocument();
    expect(screen.queryByText('놓으면 지워져요')).not.toBeInTheDocument();
  });

  it('더보기를 누르면 시트가 열리고, 탭을 바꾸면 그 탭의 이모티콘을 보여 준다', async () => {
    const user = userEvent.setup();
    renderPhoto('/groups/company/photos/2026-11-26/doyun');

    await user.click(screen.getByRole('button', { name: '이모티콘 더보기' }));
    const sheet = screen.getByRole('dialog', { name: '이모티콘 더보기' });
    expect(within(sheet).getByRole('button', { name: '최근' })).toHaveAttribute(
      'aria-pressed',
      'true',
    );

    await user.click(within(sheet).getByRole('button', { name: '동물' }));

    expect(within(sheet).getByRole('button', { name: '🐶 붙이기' })).toBeInTheDocument();
    expect(within(sheet).queryByRole('button', { name: '🍔 붙이기' })).not.toBeInTheDocument();
  });

  it('아래로 더 내릴 이모티콘이 있을 때만 그리드 아래 끝을 흐리게 한다', async () => {
    const user = userEvent.setup();
    renderPhoto('/groups/company/photos/2026-11-26/doyun');
    await user.click(screen.getByRole('button', { name: '이모티콘 더보기' }));
    const sheet = screen.getByRole('dialog', { name: '이모티콘 더보기' });
    // jsdom은 크기를 재지 않으므로, 한 줄 7개 × 50px로 3줄이 보이는 그리드를 흉내 낸다
    const grid = sheet.querySelector<HTMLElement>('[data-sheet-scroll]')!;
    const ROW = 50;
    Object.defineProperty(grid, 'clientHeight', { value: ROW * 3 });
    Object.defineProperty(grid, 'scrollHeight', {
      get: () => Math.ceil(grid.querySelectorAll('button').length / 7) * ROW,
    });
    const fade = sheet.querySelector('[data-more-below]')!;

    await user.click(within(sheet).getByRole('button', { name: '동물' }));
    expect(fade).toHaveAttribute('data-more-below', 'true');

    await user.click(within(sheet).getByRole('button', { name: '최근' }));
    expect(fade).toHaveAttribute('data-more-below', 'false');

    await user.click(within(sheet).getByRole('button', { name: '동물' }));
    grid.scrollTop = ROW * 3;
    fireEvent.scroll(grid);
    expect(fade).toHaveAttribute('data-more-below', 'false');
  });

  it('검색하면 이름에 검색어가 든 이모티콘만 보이고, 지우면 고른 탭으로 돌아간다', async () => {
    const user = userEvent.setup();
    renderPhoto('/groups/company/photos/2026-11-26/doyun');
    await user.click(screen.getByRole('button', { name: '이모티콘 더보기' }));
    const sheet = screen.getByRole('dialog', { name: '이모티콘 더보기' });
    await user.click(within(sheet).getByRole('button', { name: '음식' }));
    const search = within(sheet).getByRole('textbox', { name: '이모티콘 검색' });

    await user.type(search, '고양');

    expect(within(sheet).getByRole('button', { name: '🐱 붙이기' })).toBeInTheDocument();
    expect(within(sheet).queryByRole('button', { name: '🍔 붙이기' })).not.toBeInTheDocument();
    expect(within(sheet).getByRole('button', { name: '음식' })).toHaveAttribute(
      'aria-pressed',
      'false',
    );

    await user.clear(search);

    expect(within(sheet).getByRole('button', { name: '🍔 붙이기' })).toBeInTheDocument();
  });

  it('맞는 이모티콘이 없으면 검색어와 함께 없다고 알린다', async () => {
    const user = userEvent.setup();
    renderPhoto('/groups/company/photos/2026-11-26/doyun');
    await user.click(screen.getByRole('button', { name: '이모티콘 더보기' }));

    await user.type(screen.getByRole('textbox', { name: '이모티콘 검색' }), '뷁');

    expect(screen.getByText("'뷁'에 맞는 이모티콘이 없어요")).toBeInTheDocument();
  });

  it('시트에서 이모티콘을 탭하면 시트가 닫히고 사진에 붙는다', async () => {
    const user = userEvent.setup();
    renderPhoto('/groups/company/photos/2026-11-26/doyun');
    await user.click(screen.getByRole('button', { name: '이모티콘 더보기' }));
    const sheet = screen.getByRole('dialog', { name: '이모티콘 더보기' });
    await user.click(within(sheet).getByRole('button', { name: '동물' }));

    await user.click(within(sheet).getByRole('button', { name: '🐶 붙이기' }));

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    // 시트가 닫히고 0.22초 뒤에 붙는다
    await waitFor(() =>
      expect(screen.getByRole('status')).toHaveTextContent('도윤님에게 반응을 보냈어요'),
    );
    expect(currentSlide()).toHaveTextContent('🐶');
    expect(screen.getByText('내 이모티콘 2 / 5')).toBeInTheDocument();
  });

  it('붙인 이모티콘은 다음에 시트를 열면 최근 탭 왼쪽 위에 나온다', async () => {
    const user = userEvent.setup();
    renderPhoto('/groups/company/photos/2026-11-26/doyun');
    await user.click(screen.getByRole('button', { name: '이모티콘 더보기' }));
    const sheet = screen.getByRole('dialog', { name: '이모티콘 더보기' });
    const firstInSheet = () => within(sheet).getAllByRole('button', { name: /붙이기$/ })[0];
    expect(firstInSheet()).toHaveAccessibleName('😍 붙이기');
    await user.click(within(sheet).getByRole('button', { name: '동물' }));

    await user.click(within(sheet).getByRole('button', { name: '🐶 붙이기' }));
    await waitFor(() => expect(currentSlide()).toHaveTextContent('🐶'));
    await user.click(screen.getByRole('button', { name: '🔥 붙이기' }));
    await user.click(screen.getByRole('button', { name: '이모티콘 더보기' }));
    // 닫고 0.3초 안에 다시 열면 보던 탭이 남아 있으므로 최근 탭을 직접 고른다
    await user.click(within(sheet).getByRole('button', { name: '최근' }));

    const names = within(sheet)
      .getAllByRole('button', { name: /붙이기$/ })
      .slice(0, 3)
      .map((button) => button.getAttribute('aria-label'));
    expect(names).toEqual(['🔥 붙이기', '🐶 붙이기', '😍 붙이기']);
  });

  it('한도가 차서 붙이지 못한 이모티콘은 최근에 넣지 않는다', async () => {
    const user = userEvent.setup();
    renderPhoto('/groups/company/photos/2026-11-26/doyun');
    const fire = screen.getByRole('button', { name: '🔥 붙이기' });
    for (let i = 0; i < 4; i += 1) await user.click(fire);

    await user.click(screen.getByRole('button', { name: '😂 붙이기' }));

    expect(await screen.findByRole('status')).toHaveTextContent(
      '이모티콘은 한 사진에 5개까지 붙일 수 있어요',
    );
    expect(recentEmojiStorage.read()).toEqual(['🔥']);
  });

  it('시트 제목을 누르면 아무것도 붙이지 않고 닫힌다', async () => {
    const user = userEvent.setup();
    renderPhoto('/groups/company/photos/2026-11-26/doyun');
    await user.click(screen.getByRole('button', { name: '이모티콘 더보기' }));

    await user.click(screen.getByRole('button', { name: '이모티콘 더보기 닫기' }));

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(screen.getByText('내 이모티콘 1 / 5')).toBeInTheDocument();
  });

  it('한마디를 보내면 댓글 수가 늘고 올린 사람에게 남겼다고 알린다', async () => {
    const user = userEvent.setup();
    renderPhoto('/groups/company/photos/2026-11-26/doyun');

    await user.click(screen.getByRole('textbox', { name: '사진에 한마디' }));
    expect(screen.queryByRole('button', { name: '한마디 보내기' })).not.toBeInTheDocument();

    await user.keyboard('나도 가 볼래');
    await user.click(screen.getByRole('button', { name: '한마디 보내기' }));

    expect(await screen.findByRole('status')).toHaveTextContent('도윤님에게 댓글을 남겼어요');
    expect(screen.getByRole('textbox', { name: '사진에 한마디' })).toHaveValue('');
    expect(await screen.findByRole('button', { name: '댓글 2개' })).toBeInTheDocument();
  });

  it('쓰는 동안 댓글 버튼을 숨기고, 키보드가 올라올 때만 이모티콘 줄도 숨긴다', async () => {
    const user = userEvent.setup();
    renderPhoto('/groups/company/photos/2026-11-26/doyun');

    await user.click(screen.getByRole('textbox', { name: '사진에 한마디' }));
    expect(screen.queryByRole('button', { name: '댓글 1개' })).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: '🔥 붙이기' }).closest('[inert]')).toBeNull();

    // 앱 WebView처럼 키보드만큼 화면이 줄어든다
    const restHeight = window.innerHeight;
    window.innerHeight = restHeight - 300;
    fireEvent(window, new Event('resize'));

    // 이모티콘 줄은 흐려지며 눌리지 않는다
    expect(screen.getByRole('button', { name: '🔥 붙이기' }).closest('[inert]')).not.toBeNull();

    window.innerHeight = restHeight;
    fireEvent(window, new Event('resize'));
    expect(screen.getByRole('button', { name: '🔥 붙이기' }).closest('[inert]')).toBeNull();
  });

  it('내 사진에 한마디를 보내면 댓글을 남겼다고만 알린다', async () => {
    const user = userEvent.setup();
    renderPhoto('/groups/company/photos/2026-11-26/me');

    await user.click(screen.getByRole('textbox', { name: '사진에 한마디' }));
    await user.keyboard('오늘 잘 나왔다');
    await user.click(screen.getByRole('button', { name: '한마디 보내기' }));

    expect(await screen.findByRole('status')).toHaveTextContent(/^댓글을 남겼어요$/);
  });

  it('빈칸만 쓰면 보내기가 나오지 않고, 빈 채로 벗어나면 입력을 닫는다', async () => {
    const user = userEvent.setup();
    renderPhoto('/groups/company/photos/2026-11-26/doyun');

    await user.click(screen.getByRole('textbox', { name: '사진에 한마디' }));
    await user.keyboard('   ');
    expect(screen.queryByRole('button', { name: '한마디 보내기' })).not.toBeInTheDocument();

    await user.clear(screen.getByRole('textbox', { name: '사진에 한마디' }));
    await user.keyboard('{Escape}');

    expect(await screen.findByRole('button', { name: '댓글 1개' })).toBeInTheDocument();
  });

  it('한마디는 500자까지만 들어간다', async () => {
    const user = userEvent.setup();
    renderPhoto('/groups/company/photos/2026-11-26/doyun');

    await user.click(screen.getByRole('textbox', { name: '사진에 한마디' }));
    await user.paste('가'.repeat(501));

    expect(screen.getByRole('textbox', { name: '사진에 한마디' })).toHaveValue('가'.repeat(500));
  });

  it('댓글 버튼을 누르면 최신 댓글이 맨 위인 시트가 열리고, 제목을 누르면 닫힌다', async () => {
    const user = userEvent.setup();
    renderPhoto('/groups/company/photos/2026-11-26/me');

    await user.click(screen.getByRole('button', { name: '댓글 4개' }));

    const sheet = screen.getByRole('dialog', { name: '댓글 4' });
    const rows = within(sheet).getAllByRole('listitem');
    expect(rows).toHaveLength(4);
    expect(rows[0]).toHaveTextContent('민지방금불빛 노랑 인정 👍');
    expect(rows[3]).toHaveTextContent('종연1시간 전');

    await user.click(within(sheet).getByRole('button', { name: '댓글 4 닫기' }));

    expect(screen.queryByRole('dialog', { name: '댓글 4' })).not.toBeInTheDocument();
  });

  it('시트에서 댓글을 보내면 내 댓글이 맨 위에 생기고 댓글 수가 는다', async () => {
    const user = userEvent.setup();
    renderPhoto('/groups/company/photos/2026-11-26/doyun');

    await user.click(screen.getByRole('button', { name: '댓글 1개' }));
    const sheet = screen.getByRole('dialog', { name: '댓글 1' });
    expect(within(sheet).getByRole('button', { name: '댓글 보내기' })).toBeDisabled();

    await user.type(
      within(sheet).getByRole('textbox', { name: '댓글 남기기' }),
      '  양말 어디서 샀어  ',
    );
    await user.click(within(sheet).getByRole('button', { name: '댓글 보내기' }));

    expect(screen.getByRole('dialog', { name: '댓글 2' })).toBeInTheDocument();
    expect(within(sheet).getAllByRole('listitem')[0]).toHaveTextContent('지우방금양말 어디서 샀어');
    expect(servCreateComment).toHaveBeenCalledExactlyOnceWith(
      'company',
      'doyun',
      '양말 어디서 샀어',
    );
    expect(within(sheet).getByRole('textbox', { name: '댓글 남기기' })).toHaveValue('');

    await user.click(within(sheet).getByRole('button', { name: '댓글 2 닫기' }));

    expect(screen.getByRole('button', { name: '댓글 2개' })).toBeInTheDocument();
  });

  it('댓글을 서버에 남기지 못하면 빼고 사진 위에 실패를 알린다', async () => {
    vi.mocked(servCreateComment).mockRejectedValue(new ApiError(0, '', { code: 'NETWORK_ERROR' }));
    const user = userEvent.setup();
    renderPhoto('/groups/company/photos/2026-11-26/doyun');

    await user.click(screen.getByRole('button', { name: '댓글 1개' }));
    const sheet = screen.getByRole('dialog', { name: '댓글 1' });
    await user.type(
      within(sheet).getByRole('textbox', { name: '댓글 남기기' }),
      '안 갈 댓글{Enter}',
    );

    await waitFor(() =>
      expect(screen.getByRole('status')).toHaveTextContent('연결이 불안정해요. 다시 시도해 주세요'),
    );
    // 빠진 줄은 왼쪽으로 빠지는 움직임이 끝난 뒤 사라진다
    await waitFor(() => expect(sheet).not.toHaveTextContent('안 갈 댓글'));
    expect(screen.getByRole('dialog', { name: '댓글 1' })).toBeInTheDocument();
  });

  it('읽지 않은 이전 댓글이 있으면 제목에 더해 세고, 이전 댓글을 누르면 더 읽어 붙인다', async () => {
    const base = getMockGroupPhotos('company', '2026-11-26');
    if (!base) throw new Error('목 데이터가 없다');
    const [latest] = base.comments.doyun;
    dataState.override = {
      data: {
        ...base,
        comments: { ...base.comments, doyun: [{ ...latest, id: '41' }] },
        previousCommentCounts: { doyun: 2 },
      },
      isPending: false,
      error: null,
    };
    vi.mocked(servFetchPhotoComments).mockResolvedValue({
      comments: [
        {
          commentId: 40,
          member: { memberId: 'm-1', nickname: '경섭', profileImageUrl: null },
          content: '처음 댓글',
          createdAt: '2026-11-26T08:00:00Z',
          isMine: false,
        },
      ],
      previousCount: 1,
      hasPrevious: true,
    });
    const user = userEvent.setup();
    renderPhoto('/groups/company/photos/2026-11-26/doyun');

    await user.click(screen.getByRole('button', { name: '댓글 3개' }));
    const sheet = screen.getByRole('dialog', { name: '댓글 3' });
    await user.click(within(sheet).getByRole('button', { name: /이전 댓글 2개/ }));

    expect(await within(sheet).findByText('처음 댓글')).toBeInTheDocument();
    expect(servFetchPhotoComments).toHaveBeenCalledExactlyOnceWith(
      'company',
      'doyun',
      undefined,
      41,
    );
    expect(within(sheet).getByRole('button', { name: /이전 댓글 1개/ })).toBeInTheDocument();
    expect(screen.getByRole('dialog', { name: '댓글 3' })).toBeInTheDocument();
  });

  it('빈칸만 쓰면 시트에서 보낼 수 없다', async () => {
    const user = userEvent.setup();
    renderPhoto('/groups/company/photos/2026-11-26/doyun');

    await user.click(screen.getByRole('button', { name: '댓글 1개' }));
    const sheet = screen.getByRole('dialog', { name: '댓글 1' });
    await user.type(within(sheet).getByRole('textbox', { name: '댓글 남기기' }), '   {Enter}');

    expect(within(sheet).getByRole('button', { name: '댓글 보내기' })).toBeDisabled();
    expect(within(sheet).getAllByRole('listitem')).toHaveLength(1);
  });

  it('입력 줄에서 남긴 한마디도 댓글 시트에 보인다', async () => {
    const user = userEvent.setup();
    renderPhoto('/groups/company/photos/2026-11-26/doyun');

    await user.click(screen.getByRole('textbox', { name: '사진에 한마디' }));
    await user.keyboard('나도 가 볼래');
    await user.click(screen.getByRole('button', { name: '한마디 보내기' }));
    await user.click(await screen.findByRole('button', { name: '댓글 2개' }));

    const sheet = screen.getByRole('dialog', { name: '댓글 2' });
    expect(within(sheet).getAllByRole('listitem')[0]).toHaveTextContent('지우방금나도 가 볼래');
  });

  it('댓글이 없으면 숫자 없는 제목과 첫 마디를 남겨 보라는 안내를 보여 준다', async () => {
    const user = userEvent.setup();
    renderPhoto('/groups/company/photos/2026-11-26/doyun');
    await swipe(300, 200);

    await user.click(screen.getByRole('button', { name: '댓글 0개' }));

    const sheet = screen.getByRole('dialog', { name: '댓글' });
    expect(sheet).toHaveTextContent('아직 댓글이 없어요');
    expect(sheet).toHaveTextContent('첫 마디를 남겨 보세요!');
    expect(within(sheet).queryByRole('listitem')).not.toBeInTheDocument();
  });

  it('내 댓글의 더보기에는 삭제하기만 있고, 누르면 확인 없이 지우고 지웠다고 알린다', async () => {
    const user = userEvent.setup();
    renderPhoto('/groups/company/photos/2026-11-26/doyun');
    await user.click(screen.getByRole('button', { name: '댓글 1개' }));
    const sheet = screen.getByRole('dialog', { name: '댓글 1' });
    await user.type(
      within(sheet).getByRole('textbox', { name: '댓글 남기기' }),
      '지울 댓글{Enter}',
    );

    await user.click(within(sheet).getByRole('button', { name: '지우 댓글 메뉴' }));
    const menu = screen.getByRole('menu', { name: '지우 댓글 메뉴' });
    expect(
      within(menu)
        .getAllByRole('menuitem')
        .map((item) => item.textContent),
    ).toEqual(['삭제하기']);
    await user.click(within(menu).getByRole('menuitem', { name: '삭제하기' }));

    expect(screen.queryByRole('menu')).not.toBeInTheDocument();
    expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument();
    expect(screen.getByRole('dialog', { name: '댓글 1' })).toBeInTheDocument();
    expect(await screen.findByRole('status')).toHaveTextContent('댓글을 지웠어요');
    await waitFor(() => expect(within(sheet).getAllByRole('listitem')).toHaveLength(1));
    expect(sheet).not.toHaveTextContent('지울 댓글');
  });

  it('남의 댓글의 더보기에는 신고하기와 차단하기가 있고, Esc를 누르면 메뉴만 닫힌다', async () => {
    const user = userEvent.setup();
    renderPhoto('/groups/company/photos/2026-11-26/doyun');
    await user.click(screen.getByRole('button', { name: '댓글 1개' }));

    await user.click(screen.getByRole('button', { name: '민지 댓글 메뉴' }));
    const menu = screen.getByRole('menu', { name: '민지 댓글 메뉴' });
    expect(
      within(menu)
        .getAllByRole('menuitem')
        .map((item) => item.textContent),
    ).toEqual(['신고하기', '차단하기']);
    expect(within(menu).getByRole('menuitem', { name: '신고하기' })).toHaveFocus();

    await user.keyboard('{Escape}');

    expect(screen.queryByRole('menu')).not.toBeInTheDocument();
    expect(screen.getByRole('dialog', { name: '댓글 1' })).toBeInTheDocument();
  });

  it('메뉴에서 위아래 방향키로 항목을 옮기고, 끝에서는 반대쪽 끝으로 돈다', async () => {
    const user = userEvent.setup();
    renderPhoto('/groups/company/photos/2026-11-26/doyun');
    await user.click(screen.getByRole('button', { name: '댓글 1개' }));
    await user.click(screen.getByRole('button', { name: '민지 댓글 메뉴' }));
    const report = screen.getByRole('menuitem', { name: '신고하기' });
    const block = screen.getByRole('menuitem', { name: '차단하기' });

    await user.keyboard('{ArrowDown}');
    expect(block).toHaveFocus();
    await user.keyboard('{ArrowDown}');
    expect(report).toHaveFocus();
    await user.keyboard('{ArrowUp}');
    expect(block).toHaveFocus();
    await user.keyboard('{Home}');
    expect(report).toHaveFocus();
    await user.keyboard('{End}');
    expect(block).toHaveFocus();
  });

  it('신고하기를 누르면 확인을 묻고, 신고하면 접수됐다고 알리며 댓글은 그대로 둔다', async () => {
    const user = userEvent.setup();
    renderPhoto('/groups/company/photos/2026-11-26/doyun');
    await user.click(screen.getByRole('button', { name: '댓글 1개' }));

    await user.click(screen.getByRole('button', { name: '민지 댓글 메뉴' }));
    await user.click(screen.getByRole('menuitem', { name: '신고하기' }));

    const confirm = screen.getByRole('alertdialog', { name: '이 댓글을 신고할까요?' });
    expect(confirm).toHaveTextContent('누가 신고했는지는 알리지 않아요');
    await user.click(within(confirm).getByRole('button', { name: '신고' }));

    expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument();
    expect(await screen.findByRole('status')).toHaveTextContent('신고가 접수됐어요');
    expect(servCreateReport).toHaveBeenCalledExactlyOnceWith(
      {
        targetType: 'COMMENT',
        roomId: 'company',
        targetId: 'c1',
      },
      expect.anything(),
    );
    expect(screen.getByRole('dialog', { name: '댓글 1' })).toHaveTextContent('양말 너무 귀엽다');
  });

  it('이미 신고한 것을 다시 신고해도 접수됐다고 알린다', async () => {
    vi.mocked(servCreateReport).mockResolvedValue({ alreadyReported: true });
    const user = userEvent.setup();
    renderPhoto('/groups/company/photos/2026-11-26/doyun');

    await user.click(within(currentSlide()).getByRole('button', { name: '사진 메뉴' }));
    await user.click(screen.getByRole('menuitem', { name: '신고하기' }));
    await user.click(screen.getByRole('button', { name: '신고' }));

    expect(await screen.findByRole('status')).toHaveTextContent('신고가 접수됐어요');
  });

  it('신고를 서버에 보내지 못하면 사진 위에 실패를 알린다', async () => {
    vi.mocked(servCreateReport).mockRejectedValue(NETWORK_ERROR);
    const user = userEvent.setup();
    renderPhoto('/groups/company/photos/2026-11-26/doyun');

    await user.click(within(currentSlide()).getByRole('button', { name: '사진 메뉴' }));
    await user.click(screen.getByRole('menuitem', { name: '신고하기' }));
    await user.click(screen.getByRole('button', { name: '신고' }));

    await waitFor(() =>
      expect(screen.getByRole('status')).toHaveTextContent('연결이 불안정해요. 다시 시도해 주세요'),
    );
  });

  it('신고나 차단을 취소하면 아무것도 하지 않고 댓글 시트는 열린 채로 둔다', async () => {
    const user = userEvent.setup();
    renderPhoto('/groups/company/photos/2026-11-26/doyun');
    await user.click(screen.getByRole('button', { name: '댓글 1개' }));

    await user.click(screen.getByRole('button', { name: '민지 댓글 메뉴' }));
    await user.click(screen.getByRole('menuitem', { name: '차단하기' }));
    await user.click(screen.getByRole('button', { name: '취소' }));

    expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument();
    expect(screen.getByRole('dialog', { name: '댓글 1' })).toHaveTextContent('양말 너무 귀엽다');
    expect(screen.queryByText('민지님을 차단했어요')).not.toBeInTheDocument();
  });

  it('차단하면 그 사람의 댓글이 다른 사진에서도 빠지고, 시트는 열린 채로 차단했다고 알린다', async () => {
    const user = userEvent.setup();
    renderPhoto('/groups/company/photos/2026-11-26/me');
    await user.click(screen.getByRole('button', { name: '댓글 4개' }));

    await user.click(screen.getByRole('button', { name: '민지 댓글 메뉴' }));
    await user.click(screen.getByRole('menuitem', { name: '차단하기' }));
    const confirm = screen.getByRole('alertdialog', { name: '민지님을 차단할까요?' });
    expect(confirm).toHaveTextContent('민지님에게는 알리지 않아요');
    await user.click(within(confirm).getByRole('button', { name: '차단' }));

    const sheet = screen.getByRole('dialog', { name: '댓글 3' });
    expect(await screen.findByRole('status')).toHaveTextContent('민지님을 차단했어요');
    expect(servCreateBlock).toHaveBeenCalledExactlyOnceWith('minji', expect.anything());
    await waitFor(() => expect(within(sheet).getAllByRole('listitem')).toHaveLength(3));
    expect(sheet).not.toHaveTextContent('민지');

    await user.click(within(sheet).getByRole('button', { name: '댓글 3 닫기' }));
    await swipe(300, 200);

    expect(screen.getByRole('button', { name: '댓글 0개' })).toBeInTheDocument();
  });

  it('사진 주인의 댓글에서 차단하면 그 사람 사진도 빠지고, 댓글 시트를 닫고 다음 사진을 보인다', async () => {
    const data = getMockGroupPhotos('company', '2026-11-26')!;
    const doyun = { memberId: 'doyun', name: '도윤', avatarUrl: '' };
    dataState.override = {
      data: {
        ...data,
        comments: {
          ...data.comments,
          doyun: [{ id: 'c9', author: doyun, text: '고마워', timeText: '방금', isMine: false }],
        },
      },
      isPending: false,
      error: null,
    };
    const user = userEvent.setup();
    renderPhoto('/groups/company/photos/2026-11-26/doyun');
    await user.click(screen.getByRole('button', { name: '댓글 1개' }));

    await user.click(screen.getByRole('button', { name: '도윤 댓글 메뉴' }));
    await user.click(screen.getByRole('menuitem', { name: '차단하기' }));
    await user.click(screen.getByRole('button', { name: '차단' }));

    expect(await screen.findByRole('status')).toHaveTextContent('도윤님을 차단했어요');
    expect(servCreateBlock).toHaveBeenCalledExactlyOnceWith('doyun', expect.anything());
    expect(currentSlide()).toHaveTextContent('가은');
    expect(screen.queryByText('도윤')).not.toBeInTheDocument();
    expect(screen.queryByRole('dialog', { name: /댓글/ })).not.toBeInTheDocument();
  });

  it('내 사진의 메뉴에는 사진 삭제만 있고, Esc를 누르면 아무것도 하지 않고 닫힌다', async () => {
    const user = userEvent.setup();
    renderPhoto('/groups/company/photos/2026-11-26/me');

    await user.click(within(currentSlide()).getByRole('button', { name: '사진 메뉴' }));
    const menu = screen.getByRole('menu', { name: '사진 메뉴' });
    expect(
      within(menu)
        .getAllByRole('menuitem')
        .map((item) => item.textContent),
    ).toEqual(['사진 삭제']);

    await user.keyboard('{Escape}');

    expect(screen.queryByRole('menu')).not.toBeInTheDocument();
    expect(currentSlide()).toHaveTextContent('나');
  });

  it('사진 삭제를 취소하면 사진이 그대로 남는다', async () => {
    const user = userEvent.setup();
    renderPhoto('/groups/company/photos/2026-11-26/me');

    await user.click(within(currentSlide()).getByRole('button', { name: '사진 메뉴' }));
    await user.click(screen.getByRole('menuitem', { name: '사진 삭제' }));
    await user.click(screen.getByRole('button', { name: '취소' }));

    expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: '댓글 4개' })).toBeInTheDocument();
  });

  it('내 사진을 지우면 이 그룹의 남은 친구 사진이 잠기고 지웠다고 알린다', async () => {
    const user = userEvent.setup();
    renderPhoto('/groups/company/photos/2026-11-26/me');

    await user.click(within(currentSlide()).getByRole('button', { name: '사진 메뉴' }));
    await user.click(screen.getByRole('menuitem', { name: '사진 삭제' }));
    const confirm = screen.getByRole('alertdialog', { name: '사진을 지울까요?' });
    expect(confirm).toHaveTextContent('자정 전까지 다시 찍을 수 있어요');
    await user.click(within(confirm).getByRole('button', { name: '삭제' }));

    // 화면이 나갔다가 0.35초 뒤 다시 들어오며 알린다
    await waitFor(() => expect(screen.getByRole('status')).toHaveTextContent('사진을 지웠어요'));
    expect(servDeleteRoomPhoto).toHaveBeenCalledExactlyOnceWith('company', 'me');
    expect(currentSlide()).toHaveTextContent('내 사진을 올리면 열려요');
    expect(screen.queryByText(/내 이모티콘/)).not.toBeInTheDocument();
  });

  it('남의 사진을 신고하면 접수됐다고 알리고 사진은 그대로 둔다', async () => {
    const user = userEvent.setup();
    renderPhoto('/groups/company/photos/2026-11-26/doyun');

    await user.click(within(currentSlide()).getByRole('button', { name: '사진 메뉴' }));
    expect(
      within(screen.getByRole('menu', { name: '사진 메뉴' }))
        .getAllByRole('menuitem')
        .map((item) => item.textContent),
    ).toEqual(['신고하기', '차단하기']);
    await user.click(screen.getByRole('menuitem', { name: '신고하기' }));
    const confirm = screen.getByRole('alertdialog', { name: '이 사진을 신고할까요?' });
    await user.click(within(confirm).getByRole('button', { name: '신고' }));

    expect(await screen.findByRole('status')).toHaveTextContent('신고가 접수됐어요');
    expect(servCreateReport).toHaveBeenCalledExactlyOnceWith(
      {
        targetType: 'PHOTO',
        roomId: 'company',
        targetId: 'doyun',
      },
      expect.anything(),
    );
    expect(currentSlide()).toHaveTextContent('도윤');
  });

  it('내 사진을 서버에서 지우지 못하면 사진을 그대로 두고 실패를 알린다', async () => {
    vi.mocked(servDeleteRoomPhoto).mockRejectedValue(NETWORK_ERROR);
    const user = userEvent.setup();
    renderPhoto('/groups/company/photos/2026-11-26/me');

    await user.click(within(currentSlide()).getByRole('button', { name: '사진 메뉴' }));
    await user.click(screen.getByRole('menuitem', { name: '사진 삭제' }));
    await user.click(screen.getByRole('button', { name: '삭제' }));

    await waitFor(() =>
      expect(screen.getByRole('status')).toHaveTextContent('연결이 불안정해요. 다시 시도해 주세요'),
    );
    expect(screen.getByRole('button', { name: '댓글 4개' })).toBeInTheDocument();
  });

  it('올린 사람을 차단하면 그 사진이 빠지고 다음 사진을 보이며, 그 사람 댓글도 빠진다', async () => {
    const user = userEvent.setup();
    renderPhoto('/groups/company/photos/2026-11-26/doyun');

    await user.click(within(currentSlide()).getByRole('button', { name: '사진 메뉴' }));
    await user.click(screen.getByRole('menuitem', { name: '차단하기' }));
    const confirm = screen.getByRole('alertdialog', { name: '도윤님을 차단할까요?' });
    expect(confirm).toHaveTextContent('도윤님에게는 알리지 않아요');
    await user.click(within(confirm).getByRole('button', { name: '차단' }));

    expect(await screen.findByRole('status')).toHaveTextContent('도윤님을 차단했어요');
    expect(servCreateBlock).toHaveBeenCalledExactlyOnceWith('doyun', expect.anything());
    expect(currentSlide()).toHaveTextContent('가은');
    expect(screen.queryByText('도윤')).not.toBeInTheDocument();
  });

  it('차단을 서버에 보내지 못하면 사진을 그대로 두고 실패를 알린다', async () => {
    vi.mocked(servCreateBlock).mockRejectedValue(NETWORK_ERROR);
    const user = userEvent.setup();
    renderPhoto('/groups/company/photos/2026-11-26/doyun');

    await user.click(within(currentSlide()).getByRole('button', { name: '사진 메뉴' }));
    await user.click(screen.getByRole('menuitem', { name: '차단하기' }));
    await user.click(screen.getByRole('button', { name: '차단' }));

    await waitFor(() =>
      expect(screen.getByRole('status')).toHaveTextContent('연결이 불안정해요. 다시 시도해 주세요'),
    );
    expect(currentSlide()).toHaveTextContent('도윤');
  });

  it('볼 사진이 남지 않게 차단하면 들어왔던 화면으로 돌아간다', async () => {
    const user = userEvent.setup();
    renderPhoto('/groups/college/photos/2026-11-26/chaewon');

    // 그날 사진을 한 장씩 모두 차단한다
    for (let i = 0; i < 5 && screen.queryByRole('button', { name: '사진 메뉴' }); i++) {
      await user.click(within(currentSlide()).getByRole('button', { name: '사진 메뉴' }));
      await user.click(screen.getByRole('menuitem', { name: '차단하기' }));
      await user.click(screen.getByRole('button', { name: '차단' }));
    }

    expect(await screen.findByText('현재 경로: /previous')).toBeInTheDocument();
  });

  it('숨기기를 켜면 알리고, 다른 사진으로 넘겨도 숨긴 채로 두며, 다시 누르면 보인다', async () => {
    const user = userEvent.setup();
    renderPhoto('/groups/company/photos/2026-11-26/doyun');

    await user.click(screen.getByRole('button', { name: '이모티콘 숨기기' }));

    expect(await screen.findByRole('status')).toHaveTextContent('이모티콘을 숨겼어요');

    await swipe(300, 200);
    await user.click(screen.getByRole('button', { name: '이모티콘 보이기' }));

    expect(await screen.findByRole('status')).toHaveTextContent('이모티콘이 다시 보여요');
    expect(screen.getByRole('button', { name: '이모티콘 숨기기' })).toBeInTheDocument();
  });

  it('가려진 사진에서 이모티콘을 누르면 붙이지 않고, 숨기기를 누르면 막는다', async () => {
    const user = userEvent.setup();
    renderPhoto('/groups/college/photos/2026-11-26/chaewon');

    await user.click(screen.getByRole('button', { name: '🔥 붙이기' }));

    expect(await screen.findByRole('status')).toHaveTextContent(
      '내 사진을 올리면 반응과 댓글을 남길 수 있어요',
    );
    expect(currentSlide()).not.toHaveTextContent('🔥');

    await user.click(screen.getByRole('button', { name: '이모티콘 숨기기' }));

    expect(await screen.findByRole('status')).toHaveTextContent(
      '내 사진을 올리면 반응과 댓글을 남길 수 있어요',
    );
    expect(screen.getByRole('button', { name: '이모티콘 숨기기' })).toBeInTheDocument();
  });

  it('내가 안 올린 날의 사진은 가리고 올린 사람과 반응 수를 보여 주며, 반응을 남기려 하면 막는다', async () => {
    const user = userEvent.setup();
    renderPhoto('/groups/college/photos/2026-11-26/chaewon');

    expect(currentSlide()).toHaveTextContent('내 사진을 올리면 열려요');
    expect(currentSlide()).toHaveTextContent('채원');
    expect(screen.getByRole('status')).toBeEmptyDOMElement();
    expect(screen.queryByText(/내 이모티콘/)).not.toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: '사진에 한마디를 남겨보세요' }));

    expect(await screen.findByRole('status')).toHaveTextContent(
      '내 사진을 올리면 반응과 댓글을 남길 수 있어요',
    );

    await user.click(screen.getByRole('button', { name: /^댓글 \d+개$/ }));

    expect(screen.queryByRole('dialog', { name: /^댓글/ })).not.toBeInTheDocument();
  });

  it('가려진 사진에서 촬영하기를 누르면 사진 상세를 닫고 카메라로 간다', async () => {
    const user = userEvent.setup();
    renderPhoto('/groups/college/photos/2026-11-26/chaewon');

    await user.click(screen.getByRole('button', { name: '촬영하기' }));

    expect(screen.getByText('현재 경로: /camera')).toBeInTheDocument();
  });

  it('지난 미션의 가려진 사진은 들어오자마자 반응과 댓글이 막혀 있다고 알리고, 촬영하기 없이 올릴 수 없다고 안내하며, 반응을 남기려 하면 막는다', async () => {
    vi.setSystemTime(new Date('2026-11-27T00:00:00+09:00'));
    const user = userEvent.setup();
    renderPhoto('/groups/college/photos/2026-11-26/chaewon');

    expect(await screen.findByRole('status')).toHaveTextContent(
      '지난 미션이라 반응과 댓글을 남길 수 없어요',
    );
    expect(currentSlide()).toHaveTextContent('지난 미션은 사진을 올릴 수 없어요');
    expect(screen.queryByRole('button', { name: '촬영하기' })).not.toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: '🔥 붙이기' }));

    expect(await screen.findByRole('status')).toHaveTextContent(
      '지난 미션이라 반응과 댓글을 남길 수 없어요',
    );
    expect(currentSlide()).not.toHaveTextContent('🔥');
  });

  it('보던 마지막 사진이 서버에서 빠지면 남은 앞 사진을 보인다', async () => {
    const data = getMockGroupPhotos('company', '2026-11-26')!;
    const last = data.photos.at(-1)!;
    const before = data.photos.at(-2)!;
    const { refetch } = renderPhoto(`/groups/company/photos/2026-11-26/${last.id}`);
    expect(currentSlide()).toHaveTextContent(last.authorName);

    dataState.override = {
      data: { ...data, photos: data.photos.slice(0, -1) },
      isPending: false,
      error: null,
    };
    refetch();

    expect(currentSlide()).toHaveTextContent(before.authorName);
  });

  it('연 뒤에 서버에서 사진이 모두 빠지면 에러 안내를 보인다', () => {
    const data = getMockGroupPhotos('company', '2026-11-26')!;
    const { refetch } = renderPhoto('/groups/company/photos/2026-11-26/doyun');

    dataState.override = { data: { ...data, photos: [] }, isPending: false, error: null };
    refetch();

    expect(screen.getByRole('heading', { name: '앗, 문제가 생겼어요' })).toBeInTheDocument();
  });

  it('사진을 찾지 못하면 에러 안내를 보이고, 주소로 바로 들어왔으면 뒤로 가기가 그룹 상세로 간다', async () => {
    const user = userEvent.setup();
    renderPhoto('/groups/company/photos/2026-11-26/nobody', { isDirect: true });

    expect(screen.getByRole('heading', { name: '앗, 문제가 생겼어요' })).toBeInTheDocument();
    expect(screen.getByText('RESOURCE_NOT_FOUND')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: '뒤로 가기' }));

    expect(screen.getByText('현재 경로: /groups/company')).toBeInTheDocument();
  });

  it('앞 화면이 있으면 뒤로 가기가 그 화면으로 돌아간다', async () => {
    const user = userEvent.setup();
    renderPhoto('/groups/company/photos/2026-11-26/doyun');

    await user.click(screen.getByRole('button', { name: '뒤로 가기' }));

    expect(screen.getByText('현재 경로: /previous')).toBeInTheDocument();
  });
});
