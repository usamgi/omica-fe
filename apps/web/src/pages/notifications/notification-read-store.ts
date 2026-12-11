import { create } from 'zustand';

interface NotificationReadState {
  /** 알림 화면에서 본 알림 id */
  readIds: ReadonlySet<string>;
  markRead: (ids: string[]) => void;
}

/**
 * @description 알림 화면에서 본 알림을 기억하는 스토어
 *
 * @remarks
 * 알림 화면에 들어오면 모두 읽음이 되어 다음 진입부터 안 읽음 점이 없습니다(NOT-01). 서버가 붙으면 읽음은 서버에 남기고 이 스토어는 지웁니다.
 * @internal
 */
export const useNotificationReadStore = create<NotificationReadState>()((set) => ({
  readIds: new Set(),
  markRead: (ids) => set((state) => ({ readIds: new Set([...state.readIds, ...ids]) })),
}));
