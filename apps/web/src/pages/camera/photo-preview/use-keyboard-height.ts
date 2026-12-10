import { useSyncExternalStore } from 'react';

function subscribe(onChange: () => void) {
  const viewport = window.visualViewport;
  viewport?.addEventListener('resize', onChange);
  viewport?.addEventListener('scroll', onChange);
  window.addEventListener('resize', onChange);

  return () => {
    viewport?.removeEventListener('resize', onChange);
    viewport?.removeEventListener('scroll', onChange);
    window.removeEventListener('resize', onChange);
  };
}

function keyboardHeight() {
  const viewport = window.visualViewport;
  if (!viewport) return 0;

  return Math.max(0, Math.round(window.innerHeight - viewport.height - viewport.offsetTop));
}

/**
 * @description 화면 키보드가 화면 아래를 가린 높이를 px로 돌려줍니다.
 *
 * @remarks
 * `visualViewport`가 줄어든 만큼을 키보드로 봅니다. 키보드가 없거나 브라우저가 `visualViewport`를 지원하지 않으면 0입니다. 앱 WebView처럼 키보드가 올라올 때 화면 자체가 줄어드는 환경에서는 0으로 남습니다.
 * @internal
 */
export function useKeyboardHeight() {
  return useSyncExternalStore(subscribe, keyboardHeight);
}
