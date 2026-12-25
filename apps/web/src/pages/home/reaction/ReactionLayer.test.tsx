import { act, render } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { BOARD_HEIGHT, BOARD_WIDTH } from '@/pages/home/board/board-layout';
import type { BoardPhoto } from '@/pages/home/home-types';

import { type ReactionCard, ReactionLayer } from './ReactionLayer';

const SCREEN = { width: 402, height: 874 };

function rect(width: number, height: number) {
  return DOMRect.fromRect({ x: 0, y: 0, width, height });
}

/** jsdom에는 배치가 없어, 화면은 402×874, 프레임 보드는 1배로 잰 것처럼 돌려줍니다. */
function stubLayout() {
  return vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockImplementation(function (
    this: HTMLElement,
  ) {
    if (this.dataset.intro === 'board') return rect(SCREEN.width, SCREEN.height);

    return rect(BOARD_WIDTH, BOARD_HEIGHT);
  });
}

const photo: BoardPhoto = {
  id: 'p-1',
  authorName: '지우',
  photoUrl: 'p.jpg',
  isOpen: true,
  reactions: [{ kind: 'emoji', emoji: '😍', groupId: 'g-1' }],
};

function renderLayer(cards: ReactionCard[], onOpen = vi.fn()) {
  const view = render(
    <div data-intro="board">
      <ReactionLayer
        cards={cards}
        photoSlots={cards.map(({ slot }) => slot)}
        isAfterShot={false}
        isPaused={false}
        onOpen={onOpen}
      />
    </div>,
  );

  return { ...view, onOpen };
}

const popButtons = (container: HTMLElement) => container.querySelectorAll('button');

beforeEach(() => {
  vi.useFakeTimers();
});

afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
});

describe('ReactionLayer', () => {
  it('0.3초 뒤 반응이 있는 카드 위로 이모지를 띄운다', () => {
    stubLayout();
    const { container } = renderLayer([{ photo, slot: { x: 100, y: 300 } }]);

    act(() => void vi.advanceTimersByTime(299));
    expect(popButtons(container)).toHaveLength(0);

    act(() => void vi.advanceTimersByTime(1));
    expect(popButtons(container)[0]).toHaveTextContent('😍');
  });

  it('뿅을 누르면 그 반응이 달린 사진과 그룹으로 알린다', async () => {
    stubLayout();
    const { container, onOpen } = renderLayer([{ photo, slot: { x: 100, y: 300 } }]);
    act(() => void vi.advanceTimersByTime(300));

    vi.useRealTimers();
    await userEvent.click(popButtons(container)[0]);

    expect(onOpen).toHaveBeenCalledExactlyOnceWith({
      ...photo,
      groupId: 'g-1',
      groupCount: undefined,
    });
  });

  it('반응이 없는 카드에는 띄우지 않는다', () => {
    stubLayout();
    const { container } = renderLayer([
      { photo: { ...photo, reactions: [] }, slot: { x: 100, y: 300 } },
    ]);

    act(() => void vi.advanceTimersByTime(5000));

    expect(popButtons(container)).toHaveLength(0);
  });

  it('처음 그린 뒤 새 사진이 맨 앞에 오면 0.55초 뒤 그 카드에 먼저 띄운다', () => {
    stubLayout();
    const newPhoto = {
      ...photo,
      id: 'p-new',
      reactions: [{ kind: 'emoji', emoji: '🔥', groupId: 'g-1' }],
    } satisfies BoardPhoto;
    const { container, rerender } = renderLayer([{ photo, slot: { x: 100, y: 300 } }]);
    act(() => void vi.advanceTimersByTime(300));

    rerender(
      <div data-intro="board">
        <ReactionLayer
          cards={[
            { photo: newPhoto, slot: { x: 100, y: 300 } },
            { photo, slot: { x: 260, y: 300 } },
          ]}
          photoSlots={[
            { x: 100, y: 300 },
            { x: 260, y: 300 },
          ]}
          isAfterShot={false}
          isPaused={false}
          onOpen={vi.fn()}
        />
      </div>,
    );
    act(() => void vi.advanceTimersByTime(550));

    expect([...popButtons(container)].map((button) => button.textContent)).toContain('🔥');
  });

  it('새 사진 없이 카드 순서가 바뀌면 떠 있던 뿅을 내보낸다', () => {
    stubLayout();
    const other = { ...photo, id: 'p-2' } satisfies BoardPhoto;
    const first = { photo, slot: { x: 100, y: 300 } };
    const second = { photo: other, slot: { x: 260, y: 300 } };
    const { container, rerender } = renderLayer([first, second]);
    act(() => void vi.advanceTimersByTime(300));
    expect(popButtons(container)).toHaveLength(1);

    rerender(
      <div data-intro="board">
        <ReactionLayer
          cards={[{ ...second, slot: first.slot }]}
          photoSlots={[first.slot]}
          isAfterShot={false}
          isPaused={false}
          onOpen={vi.fn()}
        />
      </div>,
    );
    act(() => void vi.advanceTimersByTime(320));

    expect(popButtons(container)).toHaveLength(0);
  });

  it('카드 순서가 그대로여도 자리가 당겨지면 떠 있던 뿅을 내보낸다', () => {
    stubLayout();
    const { container, rerender } = renderLayer([{ photo, slot: { x: 260, y: 300 } }]);
    act(() => void vi.advanceTimersByTime(300));
    expect(popButtons(container)).toHaveLength(1);

    const movedSlot = { x: 100, y: 300 };
    rerender(
      <div data-intro="board">
        <ReactionLayer
          cards={[{ photo, slot: movedSlot }]}
          photoSlots={[movedSlot]}
          isAfterShot={false}
          isPaused={false}
          onOpen={vi.fn()}
        />
      </div>,
    );
    act(() => void vi.advanceTimersByTime(320));

    expect(popButtons(container)).toHaveLength(0);
  });
});
