import { create } from 'zustand';

interface NoticeSeenState {
  hasSeenNewNotice: boolean;
  markSeen: () => void;
}

/**
 * 공지 목록에 들어가 새 공지를 봤는지입니다. 공지 API가 붙기 전에 프로필의 빨간 점을 지우려고 화면에 기록합니다.
 *
 * @remarks API가 붙으면 서버가 안 읽은 공지가 있는지 알려 주므로 이 스토어는 지웁니다. 앱을 다시 열면 비워집니다.
 */
export const useNoticeSeenStore = create<NoticeSeenState>()((set) => ({
  hasSeenNewNotice: false,
  markSeen: () => set({ hasSeenNewNotice: true }),
}));
