/** 오늘의 단어. 모두가 같은 단어로 찍습니다. */
export interface TodayMission {
  word: string;
}

/** 프레임 보드에 올라온 사진 한 장 */
export interface BoardPhoto {
  id: string;
  authorName: string;
  photoUrl: string;
}

/** 홈 프레임 보드에 그리는 값 */
export interface HomeBoard {
  /** 오늘 내가 올린 사진. 아직 안 찍었으면 `null`이고 가운데에 촬영하기 칸이 보입니다. */
  myPhoto: BoardPhoto | null;
  /** 친구 사진. 최근에 올린 순이고 최대 60장입니다. */
  friendPhotos: BoardPhoto[];
  /** 내가 속한 방의 친구 수. 0이면 단어 카드가 접힌 채로 시작합니다. */
  friendCount: number;
}
