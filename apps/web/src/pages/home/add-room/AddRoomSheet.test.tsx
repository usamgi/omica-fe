import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { ReactNode } from 'react';
import { describe, expect, it, vi } from 'vitest';

import { AddRoomSheet } from './AddRoomSheet';

function renderSheet(isOpen: boolean, outside?: ReactNode) {
  const handlers = { onClose: vi.fn(), onCreateRoom: vi.fn(), onJoinWithLink: vi.fn() };
  render(
    <>
      {outside}
      <AddRoomSheet isOpen={isOpen} {...handlers} />
    </>,
  );

  return handlers;
}

describe('AddRoomSheet', () => {
  it('열리면 첫 버튼에 포커스가 가고, 버튼마다 알맞은 콜백이 불린다', async () => {
    const { onCreateRoom, onJoinWithLink } = renderSheet(true);

    expect(screen.getByRole('button', { name: '그룹 만들기' })).toHaveFocus();

    await userEvent.click(screen.getByRole('button', { name: '그룹 만들기' }));
    await userEvent.click(screen.getByRole('button', { name: '초대 링크·코드로 참여하기' }));

    expect(onCreateRoom).toHaveBeenCalledOnce();
    expect(onJoinWithLink).toHaveBeenCalledOnce();
  });

  it('Esc를 누르면 닫기가 불린다', async () => {
    const { onClose } = renderSheet(true);

    await userEvent.keyboard('{Escape}');

    expect(onClose).toHaveBeenCalledOnce();
  });

  it('열린 채 다시 그려져도 포커스가 지금 버튼에 남는다', async () => {
    const handlers = { onCreateRoom: vi.fn(), onJoinWithLink: vi.fn() };
    const { rerender } = render(<AddRoomSheet isOpen onClose={() => {}} {...handlers} />);

    await userEvent.tab();
    rerender(<AddRoomSheet isOpen onClose={() => {}} {...handlers} />);

    expect(screen.getByRole('button', { name: '초대 링크·코드로 참여하기' })).toHaveFocus();
  });

  it('열린 동안 Tab과 Shift+Tab이 시트 밖으로 나가지 않는다', async () => {
    renderSheet(true, <button type="button">시트 밖</button>);
    const createRoom = screen.getByRole('button', { name: '그룹 만들기' });
    const joinWithLink = screen.getByRole('button', { name: '초대 링크·코드로 참여하기' });

    await userEvent.tab({ shift: true });
    expect(joinWithLink).toHaveFocus();

    await userEvent.tab();
    expect(createRoom).toHaveFocus();
  });

  it('닫혀 있으면 스크린 리더에 시트의 버튼이 드러나지 않는다', () => {
    renderSheet(false);

    expect(screen.queryByRole('button', { name: '그룹 만들기' })).not.toBeInTheDocument();
  });
});
