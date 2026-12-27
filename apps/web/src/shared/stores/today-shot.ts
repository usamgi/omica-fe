import { create } from 'zustand';

import { toKstDayKey } from '@/shared/lib/date';

/** 촬영 화면에서 방금 보낸 사진 */
export interface SentShot {
  /** 홈이 내 칸에 그리는 object URL. 스토어가 만들고 해제합니다. */
  photoUrl: string;
  caption: string;
  groupIds: string[];
  /** 보낸 날(한국 시간 `YYYY-MM-DD`). 홈은 보드의 미션 날짜와 같을 때만 이 사진을 그립니다. */
  dayKey: string;
}

interface TodayShotState {
  /** 오늘 보낸 사진. 아직 안 보냈으면 `null`입니다. */
  sent: SentShot | null;
  /** 보낼 때마다 1씩 늡니다. */
  sendCount: number;
  /** 홈이 내려앉는 모션을 마지막으로 튼 때의 `sendCount`입니다. */
  landedCount: number;
  /** 사진을 보낸 뒤 부릅니다. 이전에 보낸 사진의 주소는 해제합니다. 보낸 날은 응답을 받은 때가 아니라 보내기를 시작한 `sentAt`으로 셉니다. 서버가 등록한 날과 맞추려는 것입니다. */
  send: (photo: Blob, caption: string, groupIds: string[], sentAt: number) => void;
  /** 내 사진을 지우면 부릅니다. 부르지 않으면 서버에서 지운 사진을 홈이 새로고침할 때까지 계속 그립니다. */
  clearSent: () => void;
  /** 홈이 내려앉는 모션을 틀면 부릅니다. 다시 들어와도 모션이 반복되지 않습니다. */
  markLanded: () => void;
}

/**
 * @description 촬영 화면이 보낸 사진을 홈에 넘기는 스토어
 *
 * @remarks
 * 촬영 화면은 떠날 때 자기 미리보기 주소를 해제하므로, 보낼 때 사진을 넘겨받아 스토어가 따로 주소를 만듭니다. 사진은 서버에도 등록되고 홈 보드는 서버에서 다시 읽습니다. 홈은 이 사진을 내 칸에 그리고 보낸 직후 내려앉는 연출에 쓰며, 친구 사진의 열림은 서버를 따릅니다.
 * @public
 */
export const useTodayShotStore = create<TodayShotState>()((set, get) => ({
  sent: null,
  sendCount: 0,
  landedCount: 0,
  send: (photo, caption, groupIds, sentAt) => {
    const previous = get().sent;
    if (previous) URL.revokeObjectURL(previous.photoUrl);

    set((state) => ({
      sent: {
        photoUrl: URL.createObjectURL(photo),
        caption,
        groupIds,
        dayKey: toKstDayKey(sentAt),
      },
      sendCount: state.sendCount + 1,
    }));
  },
  clearSent: () => {
    const { sent } = get();
    if (!sent) return;

    URL.revokeObjectURL(sent.photoUrl);
    set({ sent: null });
  },
  markLanded: () => set((state) => ({ landedCount: state.sendCount })),
}));
