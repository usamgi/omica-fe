import { useCallback, useEffect, useRef, useState } from 'react';

import { TOAST_DURATION_MS } from '@/shared/ui/toast/toast-store';

export interface PhotoToastState {
  message: string;
  /** 반응을 보냈을 때 문구 왼쪽에 붙는 이모티콘 */
  emoji?: string;
  isOpen: boolean;
  /** 띄울 때마다 바뀝니다. 같은 문구를 다시 띄워도 새 알림으로 읽히게 합니다. */
  showCount: number;
}

interface PhotoToastOptions {
  emoji?: string;
}

/**
 * @description 사진 상세 토스트의 상태와 띄우는 함수를 돌려줍니다.
 *
 * @remarks 공통 토스트와 같이 2.2초 보이고, 떠 있는 중에 다시 띄우면 문구만 바꾸고 2.2초를 새로 셉니다.
 */
export function usePhotoToast() {
  const [toast, setToast] = useState<PhotoToastState>({ message: '', isOpen: false, showCount: 0 });
  const hideTimerRef = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => () => clearTimeout(hideTimerRef.current), []);

  const show = useCallback((message: string, { emoji }: PhotoToastOptions = {}) => {
    clearTimeout(hideTimerRef.current);
    setToast((prev) => ({ message, emoji, isOpen: true, showCount: prev.showCount + 1 }));
    hideTimerRef.current = setTimeout(
      () => setToast((prev) => ({ ...prev, isOpen: false })),
      TOAST_DURATION_MS,
    );
  }, []);

  return { toast, show };
}
