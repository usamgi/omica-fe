import { afterEach, describe, expect, it, vi } from 'vitest';

import { screenTransitionDone, startScreenTransition } from './use-transition-navigate';

/** 끝나는 때를 테스트가 정하는 가짜 화면 전환 */
function stubViewTransition() {
  let finish = () => {};
  const finished = new Promise<void>((resolve) => {
    finish = resolve;
  });
  document.startViewTransition = ((update: () => void) => {
    update();
    return { finished } as ViewTransition;
  }) as typeof document.startViewTransition;
  return () => finish();
}

describe('screenTransitionDone', () => {
  afterEach(() => {
    // @ts-expect-error jsdom에는 없는 API라 테스트가 붙인 것을 지운다
    delete document.startViewTransition;
  });

  it('전환 중이 아니면 바로 풀린다', async () => {
    await expect(screenTransitionDone()).resolves.toBeUndefined();
  });

  it('전환 중이면 전환이 끝난 뒤에 풀린다', async () => {
    const finish = stubViewTransition();
    startScreenTransition('forward', () => undefined);
    const onDone = vi.fn();
    void screenTransitionDone().then(onDone);

    await Promise.resolve();
    expect(onDone).not.toHaveBeenCalled();

    finish();
    await vi.waitFor(() => expect(onDone).toHaveBeenCalled());
    await expect(screenTransitionDone()).resolves.toBeUndefined();
  });
});
