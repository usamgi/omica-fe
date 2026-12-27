/** 홈 보드의 내 사진 */
export interface MyPhotoResponse {
  photoId: string;
  thumbnailUrl: string;
  /** 한마디를 달지 않았으면 `null` */
  caption?: string | null;
  /** 내 사진이 올라간 모든 그룹의 최근 반응(최대 10)과 댓글(최대 5). 빠져도 홈이 깨지지 않게 없을 수 있는 것으로 받습니다. */
  previews?: PreviewResponse[];
  /** 내 모든 그룹. 오늘 내 사진을 올린 그룹만 `shared`가 `true`입니다. */
  rooms: RoomShareResponse[];
}

export interface RoomShareResponse {
  roomId: string;
  shared: boolean;
}

/** 친구 사진에 달린 반응이나 댓글 하나. `type`에 맞는 쪽만 값이 있습니다. */
export interface PreviewResponse {
  type: 'REACTION' | 'COMMENT';
  emoji: string | null;
  /** 서버가 코드 포인트 8개에서 자른 댓글. 잘렸는지는 알려 주지 않습니다. */
  text: string | null;
  /** 반응이 달린 그룹 */
  roomId: string;
}

/** 홈 보드의 친구 사진 한 칸. 친구 한 명당 가장 최근 사진 한 장입니다. */
export interface FriendPhotoResponse {
  photoId: string;
  /** 올린 친구. 보드에는 친구 한 명당 한 칸입니다. */
  memberId: string;
  /** 눌렀을 때 열 대표 그룹. 내가 오늘 올린 그룹이 먼저입니다. */
  roomId: string;
  authorName: string;
  thumbnailUrl: string;
  /** 이 사진이 걸린 내 그룹 중 내가 오늘 올린 그룹이 하나라도 있으면 `true` */
  isOpen: boolean;
  /** 이 사진이 걸린 내 모든 그룹의 이름. 둘 이상이면 눌렀을 때 그룹을 고릅니다. */
  roomNames?: string[];
  /** `since`가 거르는 기준과 같은 시각(ISO) */
  uploadedAt: string;
  /**
   * @description 이 사진이 걸린 내 모든 그룹의 최근 반응(최대 10)과 댓글(최대 5)
   *
   * @remarks
   * 다른 팀이 바꾸는 응답이라, 이 필드가 빠져도 홈이 깨지지 않게 없을 수 있는 것으로 받습니다.
   */
  previews?: PreviewResponse[];
}

/** 오늘 미션이 없으면 `word`가 `null`입니다. */
export interface HomeBoardResponse {
  /** 오늘 미션의 날짜(`YYYY-MM-DD`). 사진 상세 주소에 씁니다. */
  missionDate: string;
  word: string | null;
  friendCount: number;
  myPhoto: MyPhotoResponse | null;
  friendPhotos: FriendPhotoResponse[];
}
