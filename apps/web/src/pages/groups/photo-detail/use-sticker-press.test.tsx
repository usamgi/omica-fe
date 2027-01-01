import { fireEvent, render, screen } from '@testing-library/react';
import { act, useRef } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import type { PhotoSticker } from './group-photo';
import { findStickerAt } from './sticker-placement';
import { StickerBubble } from './StickerBubble';
import { useStickerPress } from './use-sticker-press';

/** 이모티콘 가운데의 화면 좌표가 x, y의 1000배가 됩니다. */
const CARD = { left: 0, top: 0, width: 1000, height: 1000 };

function sticker(emoji: string, name: string, x: number, isMine = false): PhotoSticker {
  return {
    id: emoji,
    emoji,
    x,
    y: 0.1,
    isMine,
    author: { memberId: name, name, avatarUrl: '' },
    timeText: '방금',
  };
}

const MINJI = sticker('👍', '민지', 0.1);
const DOYUN = sticker('🔥', '도윤', 0.2);
const MINE = sticker('😍', '지우', 0.3, true);
const STICKERS = [MINJI, DOYUN, MINE];

const onDrop = vi.fn();
const onCarouselMove = vi.fn();

function Photo() {
  const areaRef = useRef<HTMLDivElement>(null);
  const { press, isPressShown, isBubbleShown, drag, startPress } = useStickerPress({
    areaRef,
    findSticker: (point) => findStickerAt(point, STICKERS, CARD),
    onDragMove: () => undefined,
    onDrop,
  });
  return (
    <div ref={areaRef} data-testid="photo" onPointerMove={onCarouselMove}>
      {STICKERS.map((item) => (
        <span key={item.id} onPointerDown={(event) => startPress('photo', item, event)}>
          {item.emoji}
        </span>
      ))}
      {isPressShown ? <p>사진이 어두움</p> : null}
      {drag ? <p>끄는 중</p> : null}
      <StickerBubble press={press} isShown={isBubbleShown} />
    </div>
  );
}

const at = (clientX: number) => ({ pointerId: 1, isPrimary: true, clientX, clientY: 100 });

/** 말풍선이 뜰 때까지 누르고 있습니다. */
function longPress(emoji: string, clientX: number) {
  fireEvent.pointerDown(screen.getByText(emoji), at(clientX));
  act(() => vi.advanceTimersByTime(420));
}

// 누르고 있는 시간을 재는 동작이라 userEvent 대신 가짜 타이머와 fireEvent를 쓴다
describe('useStickerPress의 훑기', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    onDrop.mockReset();
    onCarouselMove.mockReset();
    render(<Photo />);
  });
  afterEach(() => vi.useRealTimers());

  it('남의 이모티콘을 꾹 누른 채 다른 이모티콘에 닿으면 기다리지 않고 그 정보로 바뀐다', () => {
    longPress('👍', 100);
    expect(screen.getByRole('tooltip')).toHaveTextContent('민지');

    fireEvent.pointerMove(screen.getByText('👍'), at(200));
    expect(screen.getByRole('tooltip')).toHaveTextContent('도윤');

    fireEvent.pointerMove(screen.getByText('👍'), at(300));
    expect(screen.getByRole('tooltip')).toHaveTextContent('지우');
    expect(screen.queryByText('끄는 중')).not.toBeInTheDocument();
  });

  it('이모티콘을 벗어나면 말풍선만 사라지고, 돌아오면 다시 뜬다', () => {
    longPress('👍', 100);

    fireEvent.pointerMove(screen.getByText('👍'), at(150));
    expect(screen.queryByRole('tooltip')).not.toBeInTheDocument();
    expect(screen.getByText('사진이 어두움')).toBeInTheDocument();

    fireEvent.pointerMove(screen.getByText('👍'), at(100));
    expect(screen.getByRole('tooltip')).toHaveTextContent('민지');
  });

  it('손을 떼면 훑기가 끝나 더 움직여도 말풍선이 뜨지 않는다', () => {
    longPress('👍', 100);
    fireEvent.pointerUp(screen.getByText('👍'), at(100));
    fireEvent.pointerMove(screen.getByText('👍'), at(200));

    expect(screen.queryByRole('tooltip')).not.toBeInTheDocument();
    expect(screen.queryByText('사진이 어두움')).not.toBeInTheDocument();
  });

  it('훑는 동안에는 사진 넘기기와 스크롤을 막는다', () => {
    longPress('👍', 100);
    fireEvent.pointerMove(screen.getByText('👍'), at(200));

    expect(onCarouselMove).not.toHaveBeenCalled();
    // fireEvent는 기본 동작이 막히면 false를 돌려준다
    expect(fireEvent.touchMove(screen.getByTestId('photo'))).toBe(false);

    fireEvent.pointerUp(screen.getByText('👍'), at(200));
    expect(fireEvent.touchMove(screen.getByTestId('photo'))).toBe(true);
  });

  it('말풍선이 뜨기 전에 움직이면 훑지 않고 사진 넘기기에 맡긴다', () => {
    fireEvent.pointerDown(screen.getByText('👍'), at(100));
    fireEvent.pointerMove(screen.getByText('👍'), at(200));
    act(() => vi.advanceTimersByTime(420));

    expect(screen.queryByRole('tooltip')).not.toBeInTheDocument();
    expect(onCarouselMove).toHaveBeenCalled();
    expect(fireEvent.touchMove(screen.getByTestId('photo'))).toBe(true);
  });

  it('내 이모티콘은 말풍선이 뜬 뒤에 움직여도 훑지 않고 옮긴다', () => {
    longPress('😍', 300);
    expect(screen.getByRole('tooltip')).toHaveTextContent('지우');

    fireEvent.pointerMove(screen.getByText('😍'), at(200));
    expect(screen.getByText('끄는 중')).toBeInTheDocument();
    expect(screen.queryByRole('tooltip')).not.toBeInTheDocument();

    fireEvent.pointerUp(screen.getByText('😍'), at(200));
    expect(onDrop).toHaveBeenCalledWith({
      photoId: 'photo',
      sticker: MINE,
      point: { x: 200, y: 100 },
    });
  });
});
