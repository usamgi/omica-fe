import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import type { BoardPhoto } from '@/pages/home/home-types';

import { FriendPhotoCard } from './BoardCards';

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
