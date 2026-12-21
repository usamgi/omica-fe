import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { BoardViewport } from './BoardViewport';

function renderWithCard() {
  const onOpen = vi.fn();
  render(
    <BoardViewport>
      <button type="button" onClick={onOpen}>
        친구 사진
      </button>
    </BoardViewport>,
  );

  return { onOpen, card: screen.getByRole('button', { name: '친구 사진' }) };
}

/** jsdom에는 포인터 캡처가 없어, 끌기가 시작될 때 부르는 `setPointerCapture`를 빈 함수로 채웁니다. */
function stubPointerCapture() {
  HTMLElement.prototype.setPointerCapture ??= () => undefined;
  vi.spyOn(HTMLElement.prototype, 'setPointerCapture').mockImplementation(() => undefined);
}

describe('BoardViewport', () => {
  beforeEach(() => {
    stubPointerCapture();
  });

  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  it('칸을 탭하면 칸이 눌린다', async () => {
    const { onOpen, card } = renderWithCard();

    await userEvent.click(card);

    expect(onOpen).toHaveBeenCalledOnce();
  });

  it('끌다가 놓으면 칸이 눌리지 않는다', async () => {
    const { onOpen, card } = renderWithCard();

    await userEvent.pointer([
      { keys: '[TouchA>]', target: card, coords: { clientX: 100, clientY: 100 } },
      { pointerName: 'TouchA', target: card, coords: { clientX: 160, clientY: 130 } },
      { keys: '[/TouchA]', target: card, coords: { clientX: 160, clientY: 130 } },
    ]);

    expect(onOpen).not.toHaveBeenCalled();
  });

  it('조금 흔들린 탭은 끌기가 아니라 탭이다', async () => {
    const { onOpen, card } = renderWithCard();

    await userEvent.pointer([
      { keys: '[TouchA>]', target: card, coords: { clientX: 100, clientY: 100 } },
      { pointerName: 'TouchA', target: card, coords: { clientX: 103, clientY: 102 } },
      { keys: '[/TouchA]', target: card, coords: { clientX: 103, clientY: 102 } },
    ]);

    expect(onOpen).toHaveBeenCalledOnce();
  });

  it('튕겨서 미끄러지는 프레임 보드를 탭해 멈추면 칸이 눌리지 않는다', async () => {
    let now = 0;
    vi.spyOn(performance, 'now').mockImplementation(() => now);
    vi.stubGlobal('requestAnimationFrame', () => 1);
    vi.stubGlobal('cancelAnimationFrame', () => undefined);
    const user = userEvent.setup();
    const { onOpen, card } = renderWithCard();

    await user.pointer({
      keys: '[TouchA>]',
      target: card,
      coords: { clientX: 100, clientY: 100 },
    });
    now = 20;
    await user.pointer({
      pointerName: 'TouchA',
      target: card,
      coords: { clientX: 200, clientY: 100 },
    });
    now = 40;
    await user.pointer({
      pointerName: 'TouchA',
      target: card,
      coords: { clientX: 300, clientY: 100 },
    });
    await user.pointer({
      keys: '[/TouchA]',
      target: card,
      coords: { clientX: 300, clientY: 100 },
    });

    now = 1000;
    await user.pointer({
      keys: '[TouchB]',
      target: card,
      coords: { clientX: 150, clientY: 150 },
    });

    expect(onOpen).not.toHaveBeenCalled();
  });

  it('끌다가 두 손가락으로 바꿔도 다 떼면 잡는 중 표시가 사라진다', async () => {
    const user = userEvent.setup();
    const { card } = renderWithCard();

    await user.pointer([
      { keys: '[TouchA>]', target: card, coords: { clientX: 100, clientY: 100 } },
      { pointerName: 'TouchA', target: card, coords: { clientX: 160, clientY: 100 } },
    ]);
    expect(document.querySelector('[data-dragging]')).not.toBeNull();

    await user.pointer([
      { keys: '[TouchB>]', target: card, coords: { clientX: 220, clientY: 220 } },
      { keys: '[/TouchA]', target: card, coords: { clientX: 160, clientY: 100 } },
      { keys: '[/TouchB]', target: card, coords: { clientX: 220, clientY: 220 } },
    ]);

    expect(document.querySelector('[data-dragging]')).toBeNull();
  });

  it('다른 화면에 다녀오면 보던 자리에서 시작하고, 되돌리지 않으면 처음 자리에서 시작한다', async () => {
    const boardOf = (container: HTMLElement) =>
      container.querySelector<HTMLElement>('[data-intro="board"] > div');
    const first = render(<BoardViewport>칸</BoardViewport>);
    const homeTransform = boardOf(first.container)?.style.transform;
    const target = first.getByText('칸');
    await userEvent.pointer([
      { keys: '[TouchA>]', target, coords: { clientX: 0, clientY: 0 } },
      { pointerName: 'TouchA', target, coords: { clientX: 200, clientY: 150 } },
      { keys: '[/TouchA]', target, coords: { clientX: 200, clientY: 150 } },
    ]);
    const movedTransform = boardOf(first.container)?.style.transform;
    expect(movedTransform).not.toBe(homeTransform);
    first.unmount();

    const restored = render(<BoardViewport canRestoreView>칸</BoardViewport>);
    expect(boardOf(restored.container)?.style.transform).toBe(movedTransform);
    restored.unmount();

    const fresh = render(<BoardViewport>칸</BoardViewport>);
    expect(boardOf(fresh.container)?.style.transform).toBe(homeTransform);
  });
});

describe('BoardViewport 움직이는 중 표시', () => {
  const movingMark = () => document.querySelector('[data-board-moving]');

  beforeEach(() => {
    stubPointerCapture();
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'], shouldAdvanceTime: true });
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it('처음 그릴 때와 탭만 했을 때는 움직이는 중 표시가 없다', async () => {
    const user = userEvent.setup({ delay: null });
    const { card } = renderWithCard();
    expect(movingMark()).toBeNull();

    await user.pointer([
      { keys: '[TouchA>]', target: card, coords: { clientX: 100, clientY: 100 } },
      { keys: '[/TouchA]', target: card, coords: { clientX: 100, clientY: 100 } },
    ]);

    expect(movingMark()).toBeNull();
  });

  it('끌면 표시가 붙고, 손가락을 댄 채 멈춰 있으면 시간이 지나도 남는다', async () => {
    const user = userEvent.setup({ delay: null });
    const { card } = renderWithCard();

    await user.pointer([
      { keys: '[TouchA>]', target: card, coords: { clientX: 100, clientY: 100 } },
      { pointerName: 'TouchA', target: card, coords: { clientX: 160, clientY: 130 } },
    ]);
    expect(movingMark()).not.toBeNull();

    vi.advanceTimersByTime(2_000);
    expect(movingMark()).not.toBeNull();
  });

  it('놓은 뒤 움직임이 멈추고 0.5초가 지나야 표시가 떨어진다', async () => {
    const user = userEvent.setup({ delay: null });
    const { card } = renderWithCard();

    await user.pointer([
      { keys: '[TouchA>]', target: card, coords: { clientX: 100, clientY: 100 } },
      { pointerName: 'TouchA', target: card, coords: { clientX: 160, clientY: 130 } },
      { keys: '[/TouchA]', target: card, coords: { clientX: 160, clientY: 130 } },
    ]);
    vi.advanceTimersByTime(400);
    expect(movingMark()).not.toBeNull();

    vi.advanceTimersByTime(5_000);
    expect(movingMark()).toBeNull();
  });
});
