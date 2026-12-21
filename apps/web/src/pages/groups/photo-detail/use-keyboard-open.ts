import { useState, useSyncExternalStore } from 'react';

/** 보이는 화면이 이만큼(px) 넘게 줄면 키보드가 올라온 것으로 봅니다. 주소창이 접히고 펴지는 정도는 넘지 않습니다. */
const KEYBOARD_MIN_HEIGHT = 100;

function subscribe(onChange: () => void) {
  const viewport = window.visualViewport;
  viewport?.addEventListener('resize', onChange);
  window.addEventListener('resize', onChange);

  return () => {
    viewport?.removeEventListener('resize', onChange);
    window.removeEventListener('resize', onChange);
  };
}

function visibleHeight() {
  return Math.round(window.visualViewport?.height ?? window.innerHeight);
}

/** 키보드에 가리지 않고 보이는 화면 높이(px) */
export function useVisibleHeight() {
  return useSyncExternalStore(subscribe, visibleHeight);
}

/**
 * @description 입력하는 동안 화면 키보드가 올라와 있는지 돌려줍니다.
 *
 * @remarks
 * 입력을 시작한 순간보다 보이는 화면이 줄었으면 키보드로 봅니다. iOS처럼 보이는 영역만 줄어드는 환경과 앱 WebView처럼 화면 자체가 줄어드는 환경을 함께 잡고, 키보드가 없는 웹에서는 `false`로 남습니다.
 * @param isTyping 입력창에 포커스가 있는지
 */
export function useKeyboardOpen(isTyping: boolean) {
  const height = useVisibleHeight();
  const [restHeight, setRestHeight] = useState(height);
  // 입력하지 않는 동안의 높이를 기준으로 남겨 둔다
  if (!isTyping && restHeight !== height) setRestHeight(height);

  return isTyping && restHeight - height > KEYBOARD_MIN_HEIGHT;
}
