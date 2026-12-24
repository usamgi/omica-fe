import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import type { BoardPhoto } from '@/pages/home/home-types';

import { boardRange } from './board-layout';
import { FriendPhotoCard, ShootCard } from './BoardCards';
import { BoardViewport } from './BoardViewport';

function renderCard(isOpen: boolean) {
  const photo: BoardPhoto = { id: 'jisu', authorName: '지수', photoUrl: 'jisu.jpg', isOpen };
  const handlers = { onOpen: vi.fn(), onOpenLocked: vi.fn() };
  render(<FriendPhotoCard photo={photo} revealDelayMs={0} {...handlers} />);

  return { photo, ...handlers };
}

describe('FriendPhotoCard', () => {
  it('열린 친구 사진을 누르면 onOpen이 불린다', async () => {
    const { photo, onOpen, onOpenLocked } = renderCard(true);

    await userEvent.click(screen.getByRole('button', { name: '지수의 사진' }));

    expect(onOpen).toHaveBeenCalledWith(photo);
    expect(onOpenLocked).not.toHaveBeenCalled();
  });

  it('가려진 친구 사진을 누르면 onOpenLocked가 불린다', async () => {
    const { photo, onOpen, onOpenLocked } = renderCard(false);

    await userEvent.click(screen.getByRole('button', { name: '지수의 가려진 사진' }));

    expect(onOpenLocked).toHaveBeenCalledWith(photo);
    expect(onOpen).not.toHaveBeenCalled();
  });
});

describe('프레임 보드 위의 ShootCard', () => {
  beforeEach(() => {
    HTMLElement.prototype.setPointerCapture ??= () => undefined;
    vi.spyOn(HTMLElement.prototype, 'setPointerCapture').mockImplementation(() => undefined);
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  function renderShootCard() {
    const onShoot = vi.fn();
    const onPanningChange = vi.fn();
    render(
      <BoardViewport range={boardRange(6)} onPanningChange={onPanningChange}>
        <ShootCard onShoot={onShoot} />
      </BoardViewport>,
    );

    return { onShoot, onPanningChange, card: screen.getByRole('button', { name: /촬영하기/ }) };
  }

  it('짧게 누르면 촬영으로 간다', async () => {
    const { onShoot, card } = renderShootCard();

    await userEvent.pointer({ keys: '[TouchA]', target: card });

    expect(onShoot).toHaveBeenCalledOnce();
  });

  it('칸 위에서 끌면 판이 움직이고 촬영으로 가지 않는다', async () => {
    const { onShoot, onPanningChange, card } = renderShootCard();

    await userEvent.pointer([
      { keys: '[TouchA>]', target: card, coords: { clientX: 100, clientY: 100 } },
      { pointerName: 'TouchA', target: card, coords: { clientX: 160, clientY: 100 } },
      { keys: '[/TouchA]', target: card, coords: { clientX: 160, clientY: 100 } },
    ]);

    expect(onPanningChange).toHaveBeenCalledWith(true);
    expect(onShoot).not.toHaveBeenCalled();
  });
});
