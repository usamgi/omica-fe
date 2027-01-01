/** 이모티콘을 붙인 사람. 꾹 누르면 말풍선에 보입니다 (ROM-04o). */
export interface StickerAuthor {
  /** 차단할 때 서버에 보내는 회원 id */
  memberId: string;
  name: string;
  avatarUrl: string;
}

/** 사진 위에 붙은 이모티콘 한 개 */
export interface PhotoSticker {
  id: string;
  emoji: string;
  author: StickerAuthor;
  /** "1시간 전"처럼 화면에 그대로 보이는 붙인 시각 */
  timeText: string;
  /** 이모티콘 가운데의 가로 위치. 사진 폭에 대한 0~1 비율입니다. */
  x: number;
  /** 이모티콘 가운데의 세로 위치. 사진 높이에 대한 0~1 비율입니다. */
  y: number;
  /** 내가 붙였는지. '내 이모티콘 n / 5'를 셉니다. */
  isMine: boolean;
  /** 붙일 때 살짝 돌아간 각도(°). -10 ~ 10입니다. */
  rotation?: number;
}

/** 사진 상세에서 넘겨 보는 사진 한 장 */
export interface GroupPhoto {
  /** 같은 날 같은 그룹 안에서 겹치지 않는 값 */
  id: string;
  /** 이 그룹에 걸린 사진 번호. 채팅에서 이 사진의 대화를 열 때 씁니다. */
  roomPhotoId: number;
  /** 올린 사람의 회원 id. 차단할 때 씁니다. */
  authorId: string;
  authorName: string;
  authorAvatarUrl: string;
  /** "2시간 전"처럼 화면에 그대로 보이는 문구 */
  timeText: string;
  url: string;
  /** 한마디. 없으면 캡션을 그리지 않습니다. */
  caption?: string;
  stickers: PhotoSticker[];
  /** 잠겨서 `stickers`에 없고 서버가 수만 알려 준 이모티콘 수. 열린 사진은 0입니다. */
  hiddenStickerCount: number;
  commentCount: number;
  /** 내가 올린 사진인지. 반응 토스트를 '나에게'로 씁니다. */
  isMine: boolean;
  /** 그날 내가 사진을 안 올려 가려졌는지 */
  isLocked: boolean;
}

/** 한 사진에 내가 붙일 수 있는 이모티콘 수 */
export const MAX_MY_STICKERS = 5;
