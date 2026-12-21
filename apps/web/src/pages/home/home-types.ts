/** 오늘의 키워드. 모두가 같은 단어로 찍습니다. */
export interface TodayMission {
  word: string;
}

/** 사진에 달린 이모지나 한마디 하나. 홈 판 위로 뿅 떠오릅니다. */
export type BoardReaction =
  | { kind: 'emoji'; emoji: string; groupId: string }
  | { kind: 'comment'; text: string; groupId: string };

/** 프레임 보드에 올라온 사진 한 장 */
export interface BoardPhoto {
  id: string;
  authorName: string;
  photoUrl: string;
  /** 내가 공유한 그룹과 겹쳐 볼 수 있는 사진. 아니면 흐리게 가립니다. 내 사진은 늘 `true`입니다. */
  isOpen: boolean;
  /** 이 사진에 달린 반응. 없으면 뿅이 뜨지 않습니다. */
  reactions?: BoardReaction[];
  /** 누르면 이 그룹의 사진 상세로 들어갑니다. 없으면 상세를 열 수 없습니다(가짜 데이터). */
  groupId?: string;
}

/** 홈 프레임 보드에 그리는 값 */
export interface HomeBoard {
  /** 오늘 내가 올린 사진. 아직 안 찍었으면 `null`이고 가운데에 촬영하기 칸이 보입니다. 친구 사진이 열리는지는 사진마다 `isOpen`이 정합니다. */
  myPhoto: BoardPhoto | null;
  /** 친구 사진. 최근에 올린 순이고 최대 60장입니다. */
  friendPhotos: BoardPhoto[];
  /** 내가 속한 방의 친구 수. 0이면 단어 카드가 접힌 채로 시작합니다. */
  friendCount: number;
  /** 오늘 미션의 날짜(`YYYY-MM-DD`). 사진 상세 주소에 쓰고, 가짜 데이터에는 없습니다. */
  missionDate?: string;
}
