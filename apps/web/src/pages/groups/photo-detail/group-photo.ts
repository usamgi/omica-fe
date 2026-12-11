/** 사진 위에 붙은 이모티콘 한 개 */
export interface PhotoSticker {
  id: string;
  emoji: string;
  /** 이모티콘 가운데의 가로 위치. 사진 폭에 대한 0~1 비율입니다. */
  x: number;
  /** 이모티콘 가운데의 세로 위치. 사진 높이에 대한 0~1 비율입니다. */
  y: number;
  /** 내가 붙였는지. '내 이모티콘 n / 5'를 셉니다. */
  isMine: boolean;
}

/** 사진 상세에서 넘겨 보는 사진 한 장 */
export interface GroupPhoto {
  /** 같은 날 같은 그룹 안에서 겹치지 않는 값 */
  id: string;
  authorName: string;
  authorAvatarUrl: string;
  /** "2시간 전"처럼 화면에 그대로 보이는 문구 */
  timeText: string;
  url: string;
  /** 한마디. 없으면 캡션을 그리지 않습니다. */
  caption?: string;
  stickers: PhotoSticker[];
  commentCount: number;
  /** 그날 내가 사진을 안 올려 가려졌는지 */
  isLocked: boolean;
}

/** 한 사진에 내가 붙일 수 있는 이모티콘 수 */
export const MAX_MY_STICKERS = 5;
