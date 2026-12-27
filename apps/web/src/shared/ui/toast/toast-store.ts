import { create } from 'zustand';

export const TOAST_DURATION_MS = 2200;

/**
 * 토스트 아래 여백. 안전 영역(홈 인디케이터) 위로 잰 px입니다.
 *
 * @remarks 시안은 화면 맨 아래에 깔린 것 바로 위에 토스트를 둡니다. 화면마다 `useToastBottomOffset`으로 고릅니다.
 */
export const TOAST_BOTTOM_OFFSET = {
  /** 아래에 깔린 것이 없는 화면. 홈 인디케이터 위 14px */
  default: 14,
  /** 하단 버튼(Bottom CTA) 영역 바로 위. 버튼 위 여백 12 + 버튼 56 + 버튼 아래 간격 24 */
  bottomCta: 92,
  /** 보조 링크가 있는 하단 버튼 영역 바로 위. 버튼 위 여백 12 + 버튼 56 + 보조 링크 58 */
  bottomCtaWithLink: 126,
  /** 탭 바 위 6px. 탭 바 아래 여백 24 + 탭 바 80 + 6 */
  tabBar: 110,
  /** 채팅 입력창 바로 위. 입력창 영역 61 + 14 */
  chatComposer: 75,
} as const;

interface ToastOptions {
  hasCheck?: boolean;
  /** 잠김이나 막힘을 알릴 때 `true`. 체크 대신 빨간 느낌표를 붙입니다. */
  hasError?: boolean;
}

interface ToastState {
  /** 띄울 때마다 바뀝니다. 같은 문구를 다시 띄워도 새 알림으로 읽히게 합니다. */
  showCount: number;
  message: string;
  hasCheck: boolean;
  hasError: boolean;
  isOpen: boolean;
  /** 지금 화면의 토스트 아래 여백. `TOAST_BOTTOM_OFFSET` 참고 */
  bottomOffset: number;
  show: (message: string, options?: ToastOptions) => void;
}

let hideTimer: ReturnType<typeof setTimeout> | undefined;

export const useToastStore = create<ToastState>()((set) => ({
  showCount: 0,
  message: '',
  hasCheck: true,
  hasError: false,
  isOpen: false,
  bottomOffset: TOAST_BOTTOM_OFFSET.default,
  show: (message, { hasCheck = true, hasError = false } = {}) => {
    clearTimeout(hideTimer);
    set((state) => ({
      showCount: state.showCount + 1,
      message,
      hasCheck: hasCheck && !hasError,
      hasError,
      isOpen: true,
    }));
    hideTimer = setTimeout(() => set({ isOpen: false }), TOAST_DURATION_MS);
  },
}));
