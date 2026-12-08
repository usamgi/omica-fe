import { create } from 'zustand';

export const TOAST_DURATION_MS = 2200;

interface ToastOptions {
  hasCheck?: boolean;
}

interface ToastState {
  /** 띄울 때마다 바뀝니다. 같은 문구를 다시 띄워도 새 알림으로 읽히게 합니다. */
  showCount: number;
  message: string;
  hasCheck: boolean;
  isOpen: boolean;
  show: (message: string, options?: ToastOptions) => void;
}

let hideTimer: ReturnType<typeof setTimeout> | undefined;

export const useToastStore = create<ToastState>()((set) => ({
  showCount: 0,
  message: '',
  hasCheck: true,
  isOpen: false,
  show: (message, { hasCheck = true } = {}) => {
    clearTimeout(hideTimer);
    set((state) => ({ showCount: state.showCount + 1, message, hasCheck, isOpen: true }));
    hideTimer = setTimeout(() => set({ isOpen: false }), TOAST_DURATION_MS);
  },
}));
