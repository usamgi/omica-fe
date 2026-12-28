import { useEffect, useLayoutEffect, useSyncExternalStore } from 'react';

/** 입력창을 눌렀는데 키보드가 올라오지 않으면(외장 키보드 등) 이만큼 뒤에 다시 보입니다. 처음 뜨는 키보드는 1초 가까이 걸립니다. */
const KEYBOARD_WAIT_MS = 1500;
/** 자동 포커스는 아이폰에서 키보드를 부르지 못할 때가 많아, 안내 문구가 오래 숨지 않게 짧게 기다립니다. */
const AUTO_FOCUS_WAIT_MS = 600;
/** iOS는 키보드 높이를 알린 뒤 0.1초 남짓 지나 페이지를 밉니다. 그보다 먼저 보이면 밀립니다. */
const REVEAL_DELAY_MS = 300;

function isIos() {
  return typeof CSS !== 'undefined' && CSS.supports('-webkit-touch-callout', 'none');
}

function isZoomed() {
  return (window.visualViewport?.scale ?? 1) > 1;
}

/** iOS는 페이지가 밀린 동안 `window.innerHeight`도 줄어서, 줄지 않는 `clientHeight`를 기준으로 잽니다. 배율을 곱해야 두 손가락 확대를 키보드로 보지 않습니다. */
function readKeyboardHeight() {
  const viewport = window.visualViewport;
  if (!viewport) return 0;

  const visibleHeight = viewport.height * viewport.scale;

  return Math.max(0, Math.round(document.documentElement.clientHeight - visibleHeight));
}

/** 밀려 올라간 페이지를 제자리로 되돌립니다. `window.scrollTo`는 크롬 계열에서 보이는 영역만 밀린 것을 되돌리지 못합니다. */
function restorePage() {
  const offsetTop = window.visualViewport?.offsetTop ?? 0;
  if (isZoomed() || (window.scrollY <= 0 && offsetTop <= 0)) return;

  document.documentElement.scrollIntoView({ block: 'start', behavior: 'instant' });
}

function subscribe(onChange: () => void) {
  const viewport = window.visualViewport;
  const handleChange = () => {
    restorePage();
    onChange();
  };

  viewport?.addEventListener('resize', handleChange);
  viewport?.addEventListener('scroll', handleChange);
  window.addEventListener('resize', handleChange);
  window.addEventListener('scroll', handleChange);

  return () => {
    viewport?.removeEventListener('resize', handleChange);
    viewport?.removeEventListener('scroll', handleChange);
    window.removeEventListener('resize', handleChange);
    window.removeEventListener('scroll', handleChange);
  };
}

/** 페이지가 끌리면 `restorePage`와 서로 당겨 화면이 떨립니다. 확대한 화면을 옮기는 것과 긴 한마디를 옆으로 미는 것은 막지 않습니다. */
function blockPageDrag(event: TouchEvent) {
  const { target } = event;
  const isLongInput = target instanceof HTMLInputElement && target.scrollWidth > target.clientWidth;
  if (!event.cancelable || event.touches.length > 1 || isZoomed() || isLongInput) return;

  event.preventDefault();
}

/**
 * @description 키보드가 자리 잡을 때까지 입력창의 글자를 투명하게 둡니다.
 *
 * @remarks
 * iOS는 투명한 입력창을 따라 페이지를 밀지 않습니다. 밀린 뒤에 되돌리면 화면 전체가 아래로 내려갔다 올라와 보입니다. 투명한 동안 붙는 `data-concealed`를 보고 `CaptionInput`이 같은 글자를 대신 보입니다.
 * @returns 부르면 입력창을 바로 다시 보이는 함수
 */
function hideUntilKeyboardSettles(input: HTMLInputElement, waitMs: number) {
  const viewport = window.visualViewport;
  const reveal = () => {
    clearTimeout(timer);
    viewport?.removeEventListener('resize', revealSoon);
    input.style.opacity = '';
    input.removeAttribute('data-concealed');
  };
  const revealSoon = () => {
    clearTimeout(timer);
    timer = setTimeout(reveal, REVEAL_DELAY_MS);
  };
  let timer = setTimeout(reveal, waitMs);

  input.style.opacity = '0';
  input.setAttribute('data-concealed', '');
  viewport?.addEventListener('resize', revealSoon);

  return reveal;
}

/** 이미 포커스가 있는 입력창을 눌러 키보드를 부르면 `focusin`이 오지 않아 `touchend`도 함께 봅니다. */
function useHiddenWhileOpening() {
  useLayoutEffect(() => {
    if (!isIos()) return;

    let reveal = () => {};
    const hide = (target: EventTarget | null, waitMs: number) => {
      if (!(target instanceof HTMLInputElement) || readKeyboardHeight() > 0) return;
      reveal();
      reveal = hideUntilKeyboardSettles(target, waitMs);
    };
    const handleFocus = (event: Event) => hide(event.target, KEYBOARD_WAIT_MS);
    const handleTouchEnd = (event: Event) => {
      if (event.target === document.activeElement) hide(event.target, KEYBOARD_WAIT_MS);
    };

    hide(document.activeElement, AUTO_FOCUS_WAIT_MS);
    document.addEventListener('focusin', handleFocus);
    document.addEventListener('touchend', handleTouchEnd);

    return () => {
      reveal();
      document.removeEventListener('focusin', handleFocus);
      document.removeEventListener('touchend', handleTouchEnd);
    };
  }, []);
}

/**
 * @description 한마디를 쓰는 동안 브라우저가 페이지를 밀어 올리지 않게 막고, 키보드가 화면 아래를 가린 높이를 px로 돌려줍니다.
 *
 * @remarks
 * 아이폰에서는 키보드가 올라오는 동안 입력창의 글자가 잠깐 투명해집니다. 입력창을 키보드 위로 올리는 것은 호출부가 맡습니다. 키보드가 올라올 때 화면 자체가 줄어드는 환경에서는 0으로 남습니다.
 * @internal
 */
export function useCaptionKeyboard() {
  const height = useSyncExternalStore(subscribe, readKeyboardHeight);
  const isOpen = height > 0;

  useHiddenWhileOpening();

  useEffect(() => {
    if (!isOpen) return;

    document.addEventListener('touchmove', blockPageDrag, { passive: false });
    return () => document.removeEventListener('touchmove', blockPageDrag);
  }, [isOpen]);

  return height;
}
