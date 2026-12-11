/** 홈 보드의 내 사진 */
export interface MyPhotoResponse {
  photoId: string;
  thumbnailUrl: string;
}

/** 홈 보드의 친구 사진 한 칸. 친구 한 명당 가장 최근 사진 한 장입니다. */
export interface FriendPhotoResponse {
  photoId: string;
  authorName: string;
  thumbnailUrl: string;
  /** 이 사진이 걸린 내 그룹 중 내가 오늘 올린 그룹이 하나라도 있으면 `true` */
  isOpen: boolean;
}

/** 오늘 미션이 없으면 `word`가 `null`입니다. */
export interface HomeBoardResponse {
  word: string | null;
  friendCount: number;
  myPhoto: MyPhotoResponse | null;
  friendPhotos: FriendPhotoResponse[];
}
