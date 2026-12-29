import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import { ApiError } from '@/shared/api/api-fetch';
import { useToastStore } from '@/shared/ui/toast/toast-store';

import type { GroupSections } from './group-order';
import type * as MakeThumbnailModule from './make-thumbnail';
import { ShareStep } from './ShareStep';

const SECTIONS: GroupSections = {
  favorites: [
    { id: 'home', name: '우리집', emoji: '🐣', isFavorite: true, isSent: false },
    { id: 'design', name: '21 디자인과 동기', emoji: '🐣', isFavorite: true, isSent: false },
    { id: 'depromeet', name: '디프만 19기', emoji: '🐣', isFavorite: true, isSent: false },
  ],
  others: [
    { id: 'company', name: '회사동기 (이직드가자)', emoji: '🐣', isFavorite: false, isSent: false },
    { id: 'club', name: '동아리 팀', emoji: '🐣', isFavorite: false, isSent: false },
  ],
};

const roomsState = vi.hoisted(() => ({ current: {} as Record<string, unknown> }));

vi.mock('@/services/rooms/use-my-rooms', () => ({
  useMyRooms: () => roomsState.current,
}));

const sendState = vi.hoisted(() => ({
  mutate: vi.fn(),
  makeThumbnail: vi.fn<() => Promise<Blob>>(),
}));

vi.mock('@/services/photos/use-send-today-photo', () => ({
  useSendTodayPhoto: () => ({ mutate: sendState.mutate }),
}));

vi.mock('./make-thumbnail', async (importOriginal) => ({
  ...(await importOriginal<typeof MakeThumbnailModule>()),
  makeThumbnail: () => sendState.makeThumbnail(),
}));

interface SendCallbacks {
  onSuccess: () => void;
  onError: () => void;
}

/** 보내기가 서버에 닿을 때까지 기다렸다가 그 결과를 알립니다. */
async function settleSending(result: keyof SendCallbacks) {
  await vi.waitFor(() => expect(sendState.mutate).toHaveBeenCalled());
  const callbacks = sendState.mutate.mock.lastCall?.[1] as SendCallbacks;
  callbacks[result]();
}

interface SendInput {
  signal: AbortSignal;
  onRegister: () => void;
}

/** 뮤테이션이 불릴 때까지 기다렸다가 넘겨받은 값을 돌려줍니다. */
async function sentInput() {
  await vi.waitFor(() => expect(sendState.mutate).toHaveBeenCalled());
  return sendState.mutate.mock.lastCall?.[0] as SendInput;
}

const finishSending = () => settleSending('onSuccess');

const shot = { photo: new Blob(['photo'], { type: 'image/jpeg' }), url: 'blob:shot' };

function renderStep(
  rooms: Record<string, unknown> = { data: SECTIONS, isPending: false },
  dailyMissionId: number | null = 2,
) {
  sendState.mutate = vi.fn();
  sendState.makeThumbnail = vi.fn<() => Promise<Blob>>().mockResolvedValue(new Blob(['thumb']));
  roomsState.current = { refetch: vi.fn(), error: null, ...rooms };
  const handlers = { onBack: vi.fn(), onRetake: vi.fn(), onSent: vi.fn() };
  const step = () => (
    <ShareStep shot={shot} caption="집 가고 싶다" dailyMissionId={dailyMissionId} {...handlers} />
  );
  const { unmount, rerender } = render(step());

  return {
    ...handlers,
    unmount,
    refetch: roomsState.current.refetch,
    rerender: () => rerender(step()),
  };
}

const card = (name: string) => screen.getByRole('button', { name: new RegExp(name) });
const sendButton = () => screen.getByRole('button', { name: '다음' });

describe('ShareStep', () => {
  it('즐겨찾기와 다른 그룹이 둘 다 있으면 두 묶음 제목을 보인다', () => {
    renderStep();

    expect(screen.getByRole('heading', { name: '즐겨찾기' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: '다른 그룹' })).toBeInTheDocument();
  });

  it('즐겨찾기가 없으면 다른 그룹 제목 없이 그룹만 보인다', () => {
    renderStep({ data: { favorites: [], others: SECTIONS.others }, isPending: false });

    expect(screen.queryByRole('heading', { name: '다른 그룹' })).not.toBeInTheDocument();
    expect(card('동아리 팀')).toBeInTheDocument();
  });

  it('그룹을 읽는 동안에는 안내를 보이고 전송 버튼이 꺼진다', () => {
    renderStep({ data: undefined, isPending: true });

    expect(screen.getByText('그룹을 불러오는 중이에요')).toBeInTheDocument();
    expect(sendButton()).toBeDisabled();
  });

  it('그룹을 늦게 받아도 맨 위 즐겨찾기 그룹을 골라 둔다', () => {
    const { rerender } = renderStep({ data: undefined, isPending: true });
    roomsState.current = { ...roomsState.current, data: SECTIONS, isPending: false };
    rerender();

    expect(card('우리집')).toHaveAttribute('aria-pressed', 'true');
    expect(sendButton()).toBeEnabled();
  });

  it('고른 뒤 다시 읽은 목록에서 사라진 그룹은 선택과 전송에서 빠진다', async () => {
    const { rerender, onSent } = renderStep();

    await userEvent.click(card('동아리 팀'));
    roomsState.current = {
      ...roomsState.current,
      data: { favorites: SECTIONS.favorites, others: [SECTIONS.others[0]] },
    };
    rerender();

    const selectAll = screen.getByRole('button', { name: '전체 선택' });
    expect(selectAll).toHaveAttribute('aria-pressed', 'false');

    await userEvent.click(sendButton());
    await finishSending();

    await vi.waitFor(() => expect(onSent).toHaveBeenCalledWith(['home'], expect.any(Number)));
  });

  it('다시 해 볼 만한 실패면 다시 시도 버튼으로 다시 읽는다', async () => {
    const { refetch } = renderStep({
      data: undefined,
      isPending: false,
      error: new ApiError(0, '연결 실패', { code: 'NETWORK_ERROR' }),
    });

    expect(screen.getByRole('alert')).toHaveTextContent('그룹을 불러오지 못했어요');
    expect(sendButton()).toBeDisabled();

    await userEvent.click(screen.getByRole('button', { name: '다시 시도' }));
    expect(refetch).toHaveBeenCalledOnce();
  });

  it('다시 해도 같은 실패면 다시 시도 버튼이 없다', () => {
    renderStep({
      data: undefined,
      isPending: false,
      error: new ApiError(403, '권한이 없어요', { code: 'FORBIDDEN' }),
    });

    expect(screen.queryByRole('button', { name: '다시 시도' })).not.toBeInTheDocument();
  });

  it('처음 들어오면 맨 위 즐겨찾기 그룹 하나만 골라 둔다', () => {
    renderStep();

    expect(card('우리집')).toHaveAttribute('aria-pressed', 'true');
    expect(card('동아리 팀')).toHaveAttribute('aria-pressed', 'false');
    expect(sendButton()).toBeEnabled();
  });

  it('이미 보낸 그룹은 막고, 보낼 수 있는 맨 위 그룹을 골라 두며, 전체 선택에서도 뺀다', async () => {
    const [home, ...restFavorites] = SECTIONS.favorites;
    renderStep({
      data: { ...SECTIONS, favorites: [{ ...home, isSent: true }, ...restFavorites] },
      isPending: false,
    });
    const selectAll = screen.getByRole('button', { name: '전체 선택' });

    expect(card('우리집')).toBeDisabled();
    expect(card('우리집')).toHaveTextContent('이미 보냈어요');
    expect(card('21 디자인과 동기')).toHaveAttribute('aria-pressed', 'true');

    await userEvent.click(selectAll);
    expect(selectAll).toHaveAttribute('aria-pressed', 'true');
    await userEvent.click(sendButton());

    await vi.waitFor(() => expect(sendState.mutate).toHaveBeenCalled());
    expect(sendState.mutate.mock.lastCall?.[0]).toMatchObject({
      roomIds: ['design', 'depromeet', 'company', 'club'],
    });
  });

  it('자동으로 골라 둔 그룹이 다시 읽은 목록에서 막히면, 다른 그룹으로 넘기지 않고 선택을 비운다', async () => {
    const { rerender } = renderStep();
    const [home, ...restFavorites] = SECTIONS.favorites;
    expect(card('우리집')).toHaveAttribute('aria-pressed', 'true');

    roomsState.current = {
      ...roomsState.current,
      data: { ...SECTIONS, favorites: [{ ...home, isSent: true }, ...restFavorites] },
    };
    rerender();

    expect(screen.queryByRole('button', { pressed: true })).not.toBeInTheDocument();
    expect(sendButton()).toBeDisabled();

    await userEvent.click(card('동아리 팀'));
    expect(sendButton()).toBeEnabled();
  });

  it('모든 그룹에 이미 보냈으면 전송과 전체 선택이 꺼진다', () => {
    const sent = (groups: GroupSections['others']) =>
      groups.map((group) => ({ ...group, isSent: true }));
    renderStep({
      data: { favorites: sent(SECTIONS.favorites), others: sent(SECTIONS.others) },
      isPending: false,
    });

    expect(sendButton()).toBeDisabled();
    expect(screen.getByRole('button', { name: '전체 선택' })).toBeDisabled();
    expect(screen.queryByRole('button', { pressed: true })).not.toBeInTheDocument();
  });

  it('카드를 누르면 선택이 바뀌고, 모두 풀면 전송 버튼이 꺼진다', async () => {
    renderStep();

    await userEvent.click(card('동아리 팀'));
    expect(card('동아리 팀')).toHaveAttribute('aria-pressed', 'true');

    await userEvent.click(card('동아리 팀'));
    await userEvent.click(card('우리집'));
    expect(sendButton()).toBeDisabled();
  });

  it('전체 선택은 모두 고르고, 다시 누르면 모두 푼다', async () => {
    renderStep();
    const selectAll = screen.getByRole('button', { name: '전체 선택' });

    await userEvent.click(selectAll);
    expect(screen.getAllByRole('button', { pressed: true })).toHaveLength(6);

    await userEvent.click(selectAll);
    expect(sendButton()).toBeDisabled();
  });

  it('등록하는 중에는 뒤로 가기와 다시 찍기가 막히고, 끝나면 고른 그룹으로 알린다', async () => {
    const { onBack, onRetake, onSent } = renderStep();

    await userEvent.click(card('동아리 팀'));
    await userEvent.click(sendButton());
    const { onRegister } = await sentInput();
    act(() => onRegister());

    expect(sendButton()).toBeDisabled();
    await userEvent.click(screen.getByRole('button', { name: '뒤로 가기' }));
    await userEvent.click(screen.getByRole('button', { name: '다시 찍기' }));
    expect(onBack).not.toHaveBeenCalled();
    expect(onRetake).not.toHaveBeenCalled();

    await finishSending();

    await vi.waitFor(() =>
      expect(onSent).toHaveBeenCalledWith(['home', 'club'], expect.any(Number)),
    );
  });

  it('올리는 중에 뒤로 가면 전송을 끊고 뒤로 간다', async () => {
    const { onBack } = renderStep();

    await userEvent.click(sendButton());
    const { signal } = await sentInput();
    expect(sendButton()).toHaveAttribute('aria-busy', 'true');
    await userEvent.click(screen.getByRole('button', { name: '뒤로 가기' }));

    expect(signal.aborted).toBe(true);
    expect(onBack).toHaveBeenCalledOnce();
  });

  it('올리는 중에 브라우저 뒤로 가기로 화면이 사라져도 전송을 끊는다', async () => {
    const { unmount } = renderStep();

    await userEvent.click(sendButton());
    const { signal } = await sentInput();
    expect(signal.aborted).toBe(false);
    unmount();

    expect(signal.aborted).toBe(true);
  });

  it('썸네일을 만드는 중에 뒤로 가면 서버로 보내지 않는다', async () => {
    renderStep();
    let finishThumbnail: (thumbnail: Blob) => void = () => {};
    sendState.makeThumbnail.mockReturnValue(
      new Promise((resolve) => {
        finishThumbnail = resolve;
      }),
    );

    await userEvent.click(sendButton());
    await userEvent.click(screen.getByRole('button', { name: '뒤로 가기' }));
    await act(async () => finishThumbnail(new Blob(['thumb'])));

    expect(sendState.mutate).not.toHaveBeenCalled();
  });

  it('보내는 중에는 그룹 선택이 바뀌지 않고, 누른 순간의 그룹으로 알린다', async () => {
    const { onSent } = renderStep();

    await userEvent.click(sendButton());
    await userEvent.click(card('동아리 팀'));
    await userEvent.click(screen.getByRole('button', { name: '전체 선택' }));

    expect(card('동아리 팀')).toBeDisabled();
    expect(card('동아리 팀')).toHaveAttribute('aria-pressed', 'false');
    expect(screen.getAllByRole('button', { pressed: true })).toHaveLength(1);

    await finishSending();

    await vi.waitFor(() => expect(onSent).toHaveBeenCalledWith(['home'], expect.any(Number)));
  });

  it('보내는 동안 화면이 사라지면 보내기가 끝나도 알리지 않는다', async () => {
    const { onSent, unmount } = renderStep();

    await userEvent.click(sendButton());
    await vi.waitFor(() => expect(sendState.mutate).toHaveBeenCalled());
    unmount();
    await finishSending();

    expect(onSent).not.toHaveBeenCalled();
  });

  it('등록이 늦게 끝나도 응답을 받은 때가 아니라 보내기를 시작한 시각으로 알린다', async () => {
    const { onSent } = renderStep();
    const clickedAt = Date.now();

    await userEvent.click(sendButton());
    await vi.waitFor(() => expect(sendState.mutate).toHaveBeenCalled());
    const requestedBy = Date.now();
    const now = vi.spyOn(Date, 'now').mockReturnValue(requestedBy + 60_000);
    await finishSending();
    now.mockRestore();

    const sentAt = onSent.mock.lastCall?.[1] as number;
    expect(sentAt).toBeGreaterThanOrEqual(clickedAt);
    expect(sentAt).toBeLessThanOrEqual(requestedBy);
  });

  it('사진, 썸네일, 오늘 미션, 고른 그룹, 한마디를 함께 보낸다', async () => {
    renderStep();

    await userEvent.click(sendButton());

    await vi.waitFor(() =>
      expect(sendState.mutate).toHaveBeenCalledWith(
        expect.objectContaining({
          photo: shot.photo,
          thumbnail: expect.any(Blob),
          dailyMissionId: 2,
          roomIds: ['home'],
          caption: '집 가고 싶다',
        }),
        expect.anything(),
      ),
    );
  });

  it('보내기가 실패하면 고른 그룹이 그대로이고 다시 보낼 수 있다', async () => {
    const { onSent } = renderStep();

    await userEvent.click(card('동아리 팀'));
    await userEvent.click(sendButton());
    await settleSending('onError');

    await vi.waitFor(() => expect(sendButton()).toBeEnabled());
    expect(card('동아리 팀')).toHaveAttribute('aria-pressed', 'true');
    expect(onSent).not.toHaveBeenCalled();
  });

  it('썸네일을 만들지 못하면 보내지 않고 다시 찍어 달라고 알린다', async () => {
    renderStep();
    sendState.makeThumbnail.mockRejectedValue(new Error('decode failed'));

    await userEvent.click(sendButton());

    await vi.waitFor(() =>
      expect(useToastStore.getState().message).toBe('사진을 보낼 수 없어요. 다시 찍어 주세요'),
    );
    expect(sendState.mutate).not.toHaveBeenCalled();
    expect(sendButton()).toBeEnabled();
  });

  it('오늘 미션을 아직 못 읽었으면 전송 버튼이 꺼진다', () => {
    renderStep(undefined, null);

    expect(sendButton()).toBeDisabled();
  });
});
