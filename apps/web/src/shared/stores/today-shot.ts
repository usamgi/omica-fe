import { create } from 'zustand';

/** 촬영 화면에서 방금 보낸 사진 */
export interface SentShot {
  /** 홈이 내 칸에 그리는 object URL. 스토어가 만들고 해제합니다. */
  photoUrl: string;
  caption: string;
  groupIds: string[];
}

interface TodayShotState {
  /** 오늘 보낸 사진. 아직 안 보냈으면 `null`입니다. */
  sent: SentShot | null;
  /** 보낼 때마다 1씩 늡니다. */
  sendCount: number;
  /** 홈이 내려앉는 모션을 마지막으로 튼 때의 `sendCount`입니다. */
  landedCount: number;
  /** 사진을 보낸 뒤 부릅니다. 이전에 보낸 사진의 주소는 해제합니다. */
  send: (photo: Blob, caption: string, groupIds: string[]) => void;
  /** 홈이 내려앉는 모션을 틀면 부릅니다. 다시 들어와도 모션이 반복되지 않습니다. */
  markLanded: () => void;
}

/**
 * @description 촬영 화면이 보낸 사진을 홈에 넘기는 스토어
 *
 * @remarks
 * 촬영 화면은 떠날 때 자기 미리보기 주소를 해제하므로, 보낼 때 사진을 넘겨받아 스토어가 따로 주소를 만듭니다. 서버가 붙으면 보낸 사진은 서버에서 읽고, 이 스토어는 내려앉는 모션 신호만 남깁니다.
 * @public
 */
export const useTodayShotStore = create<TodayShotState>()((set, get) => ({
  sent: null,
  sendCount: 0,
  landedCount: 0,
  send: (photo, caption, groupIds) => {
    const previous = get().sent;
    if (previous) URL.revokeObjectURL(previous.photoUrl);

    set((state) => ({
      sent: { photoUrl: URL.createObjectURL(photo), caption, groupIds },
      sendCount: state.sendCount + 1,
    }));
  },
  markLanded: () => set((state) => ({ landedCount: state.sendCount })),
}));
