import { flushSync } from 'react-dom';
import { useNavigate } from 'react-router';

/** 새 화면이 위로 덮이며 들어오면 `forward`, 지금 화면이 걷히며 뒤 화면이 드러나면 `back`입니다. */
export type ScreenDirection = 'forward' | 'back';

/**
 * @description 화면 전환 효과(View Transitions)로 감싸 이동하는 함수를 돌려줍니다.
 *
 * @remarks
 * 이동 직전 화면을 브라우저가 붙잡아 두므로, 새 화면이 이전 화면 위로 겹쳐 나타납니다. 효과는 `styles/tokens/effects.css`의 `data-screen-transition` 규칙이 정합니다. 지원하지 않는 브라우저에서는 효과 없이 바로 이동합니다.
 * @public
 */
export function useTransitionNavigate() {
  const navigate = useNavigate();

  return (to: string, direction: ScreenDirection = 'forward') => {
    if (typeof document.startViewTransition !== 'function') {
      void navigate(to);
      return;
    }

    const root = document.documentElement;
    root.dataset.screenTransition = direction;

    const transition = document.startViewTransition(() => flushSync(() => void navigate(to)));
    void transition.finished.finally(() => delete root.dataset.screenTransition);
  };
}
