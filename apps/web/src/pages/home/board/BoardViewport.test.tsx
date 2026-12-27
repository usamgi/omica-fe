import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createRef } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { boardRange } from './board-layout';
import { getBounds } from './board-physics';
import { BoardViewport, type BoardViewportHandle } from './BoardViewport';

const RANGE = boardRange(6);

function renderWithCard() {
  const onOpen = vi.fn();
  const onPanningChange = vi.fn();
  render(
    <BoardViewport range={RANGE} onPanningChange={onPanningChange}>
      <button type="button" onClick={onOpen}>
        친구 사진
      </button>
    </BoardViewport>,
  );

  return { onOpen, onPanningChange, card: screen.getByRole('button', { name: '친구 사진' }) };
}

/** jsdom에는 포인터 캡처가 없어, 끌기가 시작될 때 부르는 `setPointerCapture`를 빈 함수로 채웁니다. */
function stubPointerCapture() {
  HTMLElement.prototype.setPointerCapture ??= () => undefined;
  vi.spyOn(HTMLElement.prototype, 'setPointerCapture').mockImplementation(() => undefined);
}

/** jsdom은 크기를 0으로 주므로 시안 화면 크기로 채웁니다. 이동 한계가 화면 크기에서 나옵니다. */
function stubScreenSize() {
  vi.spyOn(HTMLElement.prototype, 'clientWidth', 'get').mockReturnValue(402);
  vi.spyOn(HTMLElement.prototype, 'clientHeight', 'get').mockReturnValue(874);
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
    stubScreenSize();
    const boardOf = (container: HTMLElement) =>
      container.querySelector<HTMLElement>('[data-intro="board"] > div');
    const first = render(<BoardViewport range={RANGE}>칸</BoardViewport>);
    const homeTransform = boardOf(first.container)?.style.transform;
    const target = first.getByText('칸');
    await userEvent.pointer([
      { keys: '[TouchA>]', target, coords: { clientX: 0, clientY: 0 } },
      { pointerName: 'TouchA', target, coords: { clientX: 40, clientY: 30 } },
      { keys: '[/TouchA]', target, coords: { clientX: 40, clientY: 30 } },
    ]);
    const movedTransform = boardOf(first.container)?.style.transform;
    expect(movedTransform).not.toBe(homeTransform);
    first.unmount();

    const restored = render(
      <BoardViewport range={RANGE} canRestoreView>
        칸
      </BoardViewport>,
    );
    expect(boardOf(restored.container)?.style.transform).toBe(movedTransform);
    restored.unmount();

    const fresh = render(<BoardViewport range={RANGE}>칸</BoardViewport>);
    expect(boardOf(fresh.container)?.style.transform).toBe(homeTransform);
  });
});

describe('BoardViewport 사진 하나를 크게 보기 (그룹 고르기)', () => {
  const FRAME = { top: 286, bottom: 619 };
  const transformOf = (container: HTMLElement) =>
    container.querySelector<HTMLElement>('[data-intro="board"] > div')?.style.transform;

  beforeEach(() => {
    stubScreenSize();
    vi.stubGlobal('CSS', { escape: (value: string) => value });
  });

  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  function renderPhoto(canRestoreView = false) {
    const ref = createRef<BoardViewportHandle>();
    const view = render(
      <BoardViewport ref={ref} range={RANGE} canRestoreView={canRestoreView}>
        <div data-photo-id="p-1">사진</div>
      </BoardViewport>,
    );

    return { ref, ...view };
  }

  it('키웠다가 되돌리면 보던 자리와 배율로 돌아간다', () => {
    const { ref, container } = renderPhoto();
    const before = transformOf(container);

    ref.current?.focusPhoto('p-1', FRAME);
    expect(transformOf(container)).toContain('scale(1.665)');

    ref.current?.releaseFocus();
    expect(transformOf(container)).toBe(before);
  });

  it('키운 채로 상세에 다녀와도 키우기 전 자리에서 시작한다', () => {
    const first = renderPhoto();
    const before = transformOf(first.container);
    first.ref.current?.focusPhoto('p-1', FRAME);
    first.unmount();

    expect(transformOf(renderPhoto(true).container)).toBe(before);
  });
});

describe('BoardViewport 잡는 중 표시 (커서 모양)', () => {
  const draggingMark = () => document.querySelector('[data-dragging]');

  beforeEach(() => {
    stubPointerCapture();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('처음 그릴 때와 탭만 했을 때는 표시가 없다', async () => {
    const user = userEvent.setup();
    const { card } = renderWithCard();
    expect(draggingMark()).toBeNull();

    await user.pointer([
      { keys: '[TouchA>]', target: card, coords: { clientX: 100, clientY: 100 } },
      { keys: '[/TouchA]', target: card, coords: { clientX: 100, clientY: 100 } },
    ]);

    expect(draggingMark()).toBeNull();
  });

  it('끄는 동안 표시가 붙고, 빠르게 놓아 판이 미끄러지는 중이어도 손을 떼면 바로 떨어진다', async () => {
    const user = userEvent.setup();
    const { card } = renderWithCard();

    await user.pointer([
      { keys: '[TouchA>]', target: card, coords: { clientX: 100, clientY: 100 } },
      { pointerName: 'TouchA', target: card, coords: { clientX: 130, clientY: 100 } },
      { pointerName: 'TouchA', target: card, coords: { clientX: 200, clientY: 100 } },
    ]);
    expect(draggingMark()).not.toBeNull();

    await user.pointer({ keys: '[/TouchA]', target: card, coords: { clientX: 200, clientY: 100 } });

    expect(draggingMark()).toBeNull();
  });

  it('두 손가락으로 확대만 할 때는 표시가 붙지 않는다', async () => {
    const user = userEvent.setup();
    const { card } = renderWithCard();

    await user.pointer([
      { keys: '[TouchA>]', target: card, coords: { clientX: 150, clientY: 150 } },
      { keys: '[TouchB>]', target: card, coords: { clientX: 200, clientY: 200 } },
      { pointerName: 'TouchB', target: card, coords: { clientX: 260, clientY: 260 } },
    ]);

    expect(draggingMark()).toBeNull();
  });
});

describe('BoardViewport 움직이는 중 알림 (단어 카드와 하단 탭 바가 숨는다)', () => {
  const panningMark = () => document.querySelector('[data-panning]');
  const at = (clientX: number, clientY = 100) => ({ clientX, clientY });

  beforeEach(() => {
    stubPointerCapture();
    vi.useFakeTimers({
      toFake: ['setTimeout', 'clearTimeout', 'performance'],
      shouldAdvanceTime: true,
    });
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  function setup() {
    const user = userEvent.setup({ delay: null });
    const { card, onPanningChange } = renderWithCard();
    const drag = () =>
      user.pointer([
        { keys: '[TouchA>]', target: card, coords: at(100) },
        { pointerName: 'TouchA', target: card, coords: at(130) },
        { pointerName: 'TouchA', target: card, coords: at(180) },
      ]);
    const release = () => user.pointer({ keys: '[/TouchA]', target: card, coords: at(180) });

    return { user, card, onPanningChange, drag, release };
  }

  it('짧게 끌고 놓으면 시작한 지 0.4초에 끝을 알린다', async () => {
    const { onPanningChange, drag, release } = setup();

    await drag();
    expect(onPanningChange.mock.calls).toEqual([[true]]);
    expect(panningMark()).not.toBeNull();

    vi.advanceTimersByTime(100);
    await release();
    vi.advanceTimersByTime(200);
    expect(panningMark()).not.toBeNull();

    vi.advanceTimersByTime(100);
    expect(panningMark()).toBeNull();
    expect(onPanningChange.mock.calls).toEqual([[true], [false]]);
  });

  it('0.4초보다 오래 끌면 손을 뗄 때 바로 끝을 알린다', async () => {
    const { onPanningChange, drag, release } = setup();

    await drag();
    vi.advanceTimersByTime(1000);
    expect(panningMark()).not.toBeNull();
    await release();
    vi.advanceTimersByTime(0);

    expect(onPanningChange).toHaveBeenLastCalledWith(false);
  });

  it('끝나기 전에 다시 끌면 숨긴 채로 이어 간다', async () => {
    const { onPanningChange, drag, release } = setup();

    await drag();
    await release();
    vi.advanceTimersByTime(200);
    await drag();
    vi.advanceTimersByTime(1000);

    expect(panningMark()).not.toBeNull();
    expect(onPanningChange.mock.calls).toEqual([[true]]);
  });

  /** user-event는 두 손가락 가운데 하나의 떼는 이벤트를 보내지 않아, 포인터 이벤트를 직접 보냅니다. */
  function pinch(card: HTMLElement) {
    fireEvent.pointerDown(card, { pointerId: 1, pointerType: 'touch', ...at(150, 150) });
    fireEvent.pointerDown(card, { pointerId: 2, pointerType: 'touch', ...at(200, 200) });
    fireEvent.pointerMove(card, { pointerId: 2, pointerType: 'touch', ...at(260, 260) });
  }

  it('두 손가락으로 확대할 때도 알리고, 한 손가락이 남아 있으면 끝내지 않는다', () => {
    const { card, onPanningChange } = setup();

    pinch(card);
    fireEvent.pointerUp(card, { pointerId: 2, pointerType: 'touch' });
    vi.advanceTimersByTime(1000);
    expect(onPanningChange.mock.calls).toEqual([[true]]);

    fireEvent.pointerUp(card, { pointerId: 1, pointerType: 'touch' });
    vi.advanceTimersByTime(0);

    expect(onPanningChange.mock.calls).toEqual([[true], [false]]);
  });

  it('조금 흔들린 탭에는 알리지 않는다', async () => {
    const { user, card, onPanningChange } = setup();

    await user.pointer([
      { keys: '[TouchA>]', target: card, coords: at(100) },
      { pointerName: 'TouchA', target: card, coords: at(103, 102) },
      { keys: '[/TouchA]', target: card, coords: at(103, 102) },
    ]);
    vi.advanceTimersByTime(1000);

    expect(onPanningChange).not.toHaveBeenCalled();
  });
});

describe('BoardViewport 새 고리', () => {
  const zoomOf = (container: HTMLElement) => {
    const board = container.querySelector<HTMLElement>('[data-intro="board"] > div');

    return Number(/scale\((.+)\)/.exec(board?.style.transform ?? '')?.[1]);
  };

  beforeEach(() => {
    stubPointerCapture();
    stubScreenSize();
  });

  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  it('고리가 늘면 한눈에 들어오게 줄이고, 같은 고리에 사진만 늘면 그대로 둔다', () => {
    const { container, rerender } = render(<BoardViewport range={boardRange(5)}>칸</BoardViewport>);
    rerender(<BoardViewport range={boardRange(6)}>칸</BoardViewport>);
    expect(zoomOf(container)).toBe(1);

    rerender(<BoardViewport range={boardRange(7)}>칸</BoardViewport>);

    expect(zoomOf(container)).toBeCloseTo(0.448, 3);
  });

  it('손가락이 닿아 있는 동안에는 고리가 늘어도 보던 배율을 지킨다', async () => {
    const { container, rerender } = render(<BoardViewport range={boardRange(6)}>칸</BoardViewport>);
    await userEvent.pointer({ keys: '[TouchA>]', target: screen.getByText('칸') });

    rerender(<BoardViewport range={boardRange(7)}>칸</BoardViewport>);

    expect(zoomOf(container)).toBe(1);
  });

  it.each([
    ['같은 고리의 사진이', 5, 6],
    ['첫 친구 사진이', 0, 1],
  ])('줄이는 중에 %s 와도 목표 배율까지 간다', (_label, before, after) => {
    const frames: FrameRequestCallback[] = [];
    vi.stubGlobal('requestAnimationFrame', (callback: FrameRequestCallback) =>
      frames.push(callback),
    );
    vi.stubGlobal('cancelAnimationFrame', () => {
      frames.length = 0;
    });
    const { container, rerender } = render(
      <BoardViewport range={boardRange(before)}>칸</BoardViewport>,
    );
    fireEvent.wheel(screen.getByText('칸'), { deltaY: 1000 });
    frames.shift()?.(0);

    rerender(<BoardViewport range={boardRange(after)}>칸</BoardViewport>);
    while (frames.length > 0) frames.shift()?.(0);

    expect(zoomOf(container)).toBe(0.75);
  });

  it('고리가 줄어 가장 작은 배율이 커지면 그 배율로 올린다', () => {
    const { container, rerender } = render(<BoardViewport range={boardRange(6)}>칸</BoardViewport>);
    rerender(<BoardViewport range={boardRange(7)}>칸</BoardViewport>);

    rerender(<BoardViewport range={boardRange(6)}>칸</BoardViewport>);

    expect(zoomOf(container)).toBe(0.75);
  });

  describe('손가락이 닿아 있는 동안 고리가 줄면', () => {
    /** 둘째 고리가 열려 0.45배로 줄어드는 전환까지 끝난 판입니다. */
    function renderShrunkBoard() {
      const now = vi.spyOn(performance, 'now').mockReturnValue(0);
      const view = render(<BoardViewport range={boardRange(6)}>칸</BoardViewport>);
      view.rerender(<BoardViewport range={boardRange(7)}>칸</BoardViewport>);
      now.mockReturnValue(1000);

      return {
        container: view.container,
        shrinkRing: () => view.rerender(<BoardViewport range={boardRange(6)}>칸</BoardViewport>),
      };
    }

    it('끌던 판은 손가락만큼만 움직이고, 떼면 새 한계로 돌아온다', () => {
      const now = vi.spyOn(performance, 'now').mockReturnValue(0);
      const { container, rerender } = render(
        <BoardViewport range={boardRange(7)}>칸</BoardViewport>,
      );
      const target = screen.getByText('칸');
      const xOf = () => {
        const board = container.querySelector<HTMLElement>('[data-intro="board"] > div');

        return Number(/translate\((.+?)px/.exec(board?.style.transform ?? '')?.[1]);
      };
      const finger = { pointerId: 1, pointerType: 'touch', clientX: 380, clientY: 400 };
      const home = xOf();

      fireEvent.pointerDown(target, finger);
      fireEvent.pointerMove(target, { ...finger, clientX: 180 });
      expect(xOf()).toBe(home - 200);
      rerender(<BoardViewport range={boardRange(6)}>칸</BoardViewport>);
      fireEvent.pointerMove(target, { ...finger, clientX: 178 });
      expect(xOf()).toBe(home - 202);

      now.mockReturnValue(1000);
      fireEvent.pointerUp(target, { ...finger, clientX: 178 });
      const { reach } = getBounds({ x: 402, y: 874 }, 1, boardRange(6));
      expect(xOf()).toBe(home - reach.x);
    });

    it('두 손가락으로 확대하던 배율이 튀지 않는다', () => {
      const { container, shrinkRing } = renderShrunkBoard();
      const target = screen.getByText('칸');
      const first = { pointerId: 1, pointerType: 'touch', clientX: 100, clientY: 400 };
      const second = { pointerId: 2, pointerType: 'touch', clientX: 300, clientY: 400 };

      fireEvent.pointerDown(target, first);
      fireEvent.pointerDown(target, second);
      shrinkRing();
      fireEvent.pointerMove(target, { ...second, clientX: 302 });

      expect(zoomOf(container)).toBeCloseTo(0.448 * 1.01, 2);
    });

    it('짧게 눌렀다 떼도 새 가장 작은 배율로 맞춘다', async () => {
      const user = userEvent.setup();
      const { container, shrinkRing } = renderShrunkBoard();
      const target = screen.getByText('칸');

      await user.pointer({ keys: '[TouchA>]', target });
      shrinkRing();
      expect(zoomOf(container)).toBeCloseTo(0.448, 3);
      await user.pointer({ keys: '[/TouchA]', target });

      expect(zoomOf(container)).toBe(0.75);
    });

    it('두 손가락 중 하나만 남아 있었어도 마저 떼면 새 가장 작은 배율로 맞춘다', () => {
      const { container, shrinkRing } = renderShrunkBoard();
      const target = screen.getByText('칸');
      const first = { pointerId: 1, pointerType: 'touch', clientX: 100, clientY: 100 };
      const second = { pointerId: 2, pointerType: 'touch', clientX: 200, clientY: 200 };

      fireEvent.pointerDown(target, first);
      fireEvent.pointerDown(target, second);
      fireEvent.pointerUp(target, first);
      shrinkRing();
      expect(zoomOf(container)).toBeCloseTo(0.448, 3);
      fireEvent.pointerUp(target, second);

      expect(zoomOf(container)).toBe(0.75);
    });
  });
});
