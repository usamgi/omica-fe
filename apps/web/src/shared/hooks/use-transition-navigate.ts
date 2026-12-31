import { flushSync } from 'react-dom';
import { useNavigate } from 'react-router';

/**
 * 새 화면이 위로 덮이며 들어오면 `forward`, 지금 화면이 걷히며 뒤 화면이 드러나면 `back`입니다.
 * `fade`는 제자리에서 지금 화면만 흐려지며 새 화면이 드러납니다. 스플래시처럼 앞뒤 관계가 없는 이동에 씁니다.
 * `rise`는 새 화면이 조금 아래에서 떠오르며 커집니다. 홈에서 사진 상세를 열 때처럼 지금 화면 위에 펼쳐 보는 이동에 씁니다.
 */
export type ScreenDirection = 'forward' | 'back' | 'fade' | 'rise';

let activeTransition: Promise<void> | null = null;

/**
 * @description 진행 중인 화면 전환이 끝나면 풀리는 Promise를 돌려줍니다. 전환 중이 아니면 바로 풀립니다.
 *
 * @remarks iOS WebKit은 전환 도중에 시작한 CSS 트랜지션을 전환이 끝날 때 처음부터 다시 그립니다. 새 화면에 들어오자마자 띄우는 토스트처럼 움직이며 나타나는 것은 이것을 기다린 뒤 띄웁니다.
 * @public
 */
export function screenTransitionDone(): Promise<void> {
  return activeTransition ?? Promise.resolve();
}

/**
 * @description 화면 전환 효과(View Transitions)로 감싸 화면을 바꿉니다.
 *
 * @remarks
 * 주소가 그대로이고 같은 화면 안에서 단계만 바뀔 때도 씁니다. `update` 안의 변경은 `flushSync`로 바로 그려야 브라우저가 바뀐 화면을 붙잡습니다. 지원하지 않는 브라우저에서는 효과 없이 `update`만 부릅니다.
 * @public
 */
export function startScreenTransition(direction: ScreenDirection, update: () => void) {
  if (typeof document.startViewTransition !== 'function') {
    update();
    return;
  }

  const root = document.documentElement;
  root.dataset.screenTransition = direction;

  const transition = document.startViewTransition(() => flushSync(update));
  const finished = transition.finished.then(
    () => undefined,
    () => undefined,
  );
  activeTransition = finished;
  void finished.finally(() => {
    delete root.dataset.screenTransition;
    if (activeTransition === finished) activeTransition = null;
  });
}

/**
 * @description 화면 전환 효과(View Transitions)로 감싸 이동하는 함수를 돌려줍니다.
 *
 * @remarks
 * 이동 직전 화면을 브라우저가 붙잡아 두므로, 새 화면이 이전 화면 위로 겹쳐 나타납니다. 효과는 `styles/tokens/effects.css`의 `data-screen-transition` 규칙이 정합니다. 지원하지 않는 브라우저에서는 효과 없이 바로 이동합니다.
 * @public
 */
export function useTransitionNavigate() {
  const navigate = useNavigate();

  return (to: string, direction: ScreenDirection = 'forward') =>
    startScreenTransition(direction, () => void navigate(to));
}
