import type { HomeBoard } from './home-types';

/** 서버가 아직 내 사진을 주지 않았을 때 채우는 id. 내 칸 카드는 id가 아니라 내려앉은 횟수로 다시 그립니다. */
const MY_PHOTO_ID = 'me';

/**
 * @description 보낸 사진이 이 보드의 날에 보낸 것인지 알려 줍니다.
 *
 * @remarks
 * 자정이 지나 보드가 새 날로 바뀌면 어제 보낸 사진을 내 칸에 그리지 않으려고 씁니다. 가짜 보드처럼 미션 날짜가 없으면 그 날로 봅니다.
 * @param sentDayKey 보낸 날(한국 시간 `YYYY-MM-DD`)
 * @param missionDate 보드의 미션 날짜
 * @internal
 */
export function isSentShotOfDay(sentDayKey: string, missionDate: string | undefined) {
  return missionDate === undefined || sentDayKey === missionDate;
}

/**
 * @description 촬영 화면에서 보낸 사진을 내 칸에 넣은 프레임 보드를 돌려줍니다.
 *
 * @remarks
 * 내 칸의 사진만 보낸 사진으로 바꾸고, 서버가 준 내 사진의 id와 그룹, 반응은 그대로 둡니다. 친구 사진은 서버가 연 것(`isOpen`)만 엽니다. `areFriendsOpen`을 처음에 `false`로 넘겨 모두 닫았다가 `true`로 바꾸면, 서버가 연 사진의 덮개가 걷히는 모션이 돕니다.
 * @param board 지금 프레임 보드
 * @param photoUrl 보낸 사진의 주소
 * @param areFriendsOpen `false`면 친구 사진을 모두 닫고, `true`면 서버의 열림 상태를 그대로 둡니다.
 * @internal
 */
export function withSentShot(board: HomeBoard, photoUrl: string, areFriendsOpen: boolean) {
  return {
    ...board,
    myPhoto: {
      id: board.myPhoto?.id ?? MY_PHOTO_ID,
      authorName: '나',
      photoUrl,
      isOpen: true,
      reactions: board.myPhoto?.reactions,
      groupId: board.myPhoto?.groupId,
    },
    friendPhotos: board.friendPhotos.map((photo) => ({
      ...photo,
      isOpen: areFriendsOpen && photo.isOpen,
    })),
  } satisfies HomeBoard;
}
