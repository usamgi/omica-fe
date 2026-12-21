import { type RefObject, useEffect } from 'react';

const FOCUSABLE = 'button:not([disabled]), a[href], input:not([disabled]), [tabindex="0"]';

/**
 * @description 열려 있는 동안 포커스를 `containerRef` 안에 가둡니다. 팝업이 함께 씁니다.
 *
 * @remarks
 * 열리면 안의 첫 요소로 포커스를 옮기고, 끝에서 Tab(처음에서 Shift+Tab)을 누르면 반대쪽 끝으로 돌립니다. 그래서 뒤에 가려진 화면으로 포커스가 나가지 않습니다.
 * 닫히면 열기 전에 포커스가 있던 곳(보통 팝업을 연 버튼)으로 돌려줍니다.
 * @param isOpen 팝업이 열려 있는지
 * @param containerRef 포커스를 가둘 팝업. 열릴 때 그려져 있어야 합니다.
 */
export function useFocusTrap(isOpen: boolean, containerRef: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const container = containerRef.current;
    if (!isOpen || !container) return;

    const opener = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const getFocusables = () => [...container.querySelectorAll<HTMLElement>(FOCUSABLE)];
    getFocusables()[0]?.focus();

    const keepFocusInside = (event: KeyboardEvent) => {
      if (event.key !== 'Tab') return;
      const focusables = getFocusables();
      if (focusables.length === 0) return;

      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      const active = document.activeElement;
      const isOutside = !container.contains(active);
      if (!isOutside && active !== (event.shiftKey ? first : last)) return;

      event.preventDefault();
      (event.shiftKey ? last : first).focus();
    };

    document.addEventListener('keydown', keepFocusInside);
    return () => {
      document.removeEventListener('keydown', keepFocusInside);
      opener?.focus();
    };
  }, [isOpen, containerRef]);
}
