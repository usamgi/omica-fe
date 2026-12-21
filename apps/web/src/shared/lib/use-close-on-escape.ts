import { useEffect } from 'react';

/** 열려 있는 동안 Esc를 누르면 `onClose`를 부릅니다. 팝업과 시트가 함께 씁니다. */
export function useCloseOnEscape(isOpen: boolean, onClose: () => void) {
  useEffect(() => {
    if (!isOpen) return;
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', closeOnEscape);
    return () => window.removeEventListener('keydown', closeOnEscape);
  }, [isOpen, onClose]);
}
