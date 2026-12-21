import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import { EmojiDock } from './EmojiDock';

function renderDock() {
  const onTap = vi.fn();
  const onDrop = vi.fn();
  render(
    <>
      <EmojiDock
        isLocked={false}
        isHidden={false}
        isCountHidden={false}
        myStickerCount={0}
        onTap={onTap}
        onDrop={onDrop}
        onMore={vi.fn()}
      />
      <p>사진 자리</p>
    </>,
  );
  return { onTap, onDrop };
}

describe('EmojiDock', () => {
  it('칸을 끌어 다른 곳에 놓으면 놓은 화면 좌표를 넘기고, 바로 다음 탭도 붙인다', async () => {
    const { onTap, onDrop } = renderDock();
    const fire = screen.getByRole('button', { name: '🔥 붙이기' });

    await userEvent.pointer([
      { keys: '[MouseLeft>]', target: fire, coords: { clientX: 100, clientY: 300 } },
      { target: fire, coords: { clientX: 100, clientY: 200 } },
      {
        keys: '[/MouseLeft]',
        target: screen.getByText('사진 자리'),
        coords: { clientX: 100, clientY: 200 },
      },
    ]);

    expect(onDrop).toHaveBeenCalledWith('🔥', { x: 100, y: 200 });
    expect(onTap).not.toHaveBeenCalled();

    await userEvent.click(screen.getByRole('button', { name: '😍 붙이기' }));

    expect(onTap).toHaveBeenCalledWith('😍');
  });

  it('끌다가 같은 칸에 도로 놓으면 탭으로 붙이지 않는다', async () => {
    const { onTap } = renderDock();
    const fire = screen.getByRole('button', { name: '🔥 붙이기' });

    await userEvent.pointer([
      { keys: '[MouseLeft>]', target: fire, coords: { clientX: 100, clientY: 300 } },
      { target: fire, coords: { clientX: 100, clientY: 200 } },
      { target: fire, coords: { clientX: 100, clientY: 300 } },
      { keys: '[/MouseLeft]', target: fire, coords: { clientX: 100, clientY: 300 } },
    ]);

    expect(onTap).not.toHaveBeenCalled();
  });

  it('8px 안으로만 움직였다 떼면 탭이다', async () => {
    const { onTap, onDrop } = renderDock();
    const fire = screen.getByRole('button', { name: '🔥 붙이기' });

    await userEvent.pointer([
      { keys: '[MouseLeft>]', target: fire, coords: { clientX: 100, clientY: 300 } },
      { target: fire, coords: { clientX: 104, clientY: 296 } },
      { keys: '[/MouseLeft]', target: fire, coords: { clientX: 104, clientY: 296 } },
    ]);

    expect(onTap).toHaveBeenCalledWith('🔥');
    expect(onDrop).not.toHaveBeenCalled();
  });
});
