import { buildSlots } from '@/pages/groups/mission-day';
import { MOCK_GROUPS } from '@/pages/groups/mock/groups';
import { getMockMissionDays, MY_ID } from '@/pages/groups/mock/mission-days';

import type { GroupPhoto, PhotoSticker } from '@/pages/groups/photo-detail/group-photo';

type PhotoExtra = Pick<GroupPhoto, 'timeText' | 'caption' | 'stickers' | 'commentCount'>;

/** 시안 ROM-04의 이모티콘 자리를 사진 비율로 옮긴 값 */
const CHRISTMAS_STICKERS: PhotoSticker[] = [
  { id: 's1', emoji: '😮', x: 0.168, y: 0.235, isMine: false },
  { id: 's2', emoji: '⭐', x: 0.94, y: 0.057, isMine: false },
  { id: 's3', emoji: '🎀', x: 0.703, y: 0.288, isMine: false },
  { id: 's4', emoji: '🎀', x: 0.946, y: 0.657, isMine: false },
  { id: 's5', emoji: '🔴', x: 0.946, y: 0.436, isMine: false },
  { id: 's6', emoji: '🟢', x: 0.632, y: 0.578, isMine: false },
  { id: 's7', emoji: '🎀', x: 0.054, y: 0.684, isMine: false },
];

/** 사진마다 돌려 가며 붙이는 시간, 한마디, 이모티콘, 댓글 수 */
const PHOTO_EXTRAS: PhotoExtra[] = [
  {
    timeText: '2시간 전',
    caption: '벌써 크리스마스라고 ?!',
    stickers: CHRISTMAS_STICKERS,
    commentCount: 4,
  },
  {
    timeText: '3시간 전',
    caption: '오늘 하늘 진짜 맑다',
    stickers: [
      { id: 's1', emoji: '😍', x: 0.3, y: 0.4, isMine: true },
      { id: 's2', emoji: '👍', x: 0.7, y: 0.55, isMine: false },
    ],
    commentCount: 1,
  },
  { timeText: '5시간 전', stickers: [], commentCount: 0 },
];

/**
 * @description 그룹 API가 없어서 쓰는 사진 상세 목록입니다. 그룹 상세의 목 데이터에서 그날 올린 사진을 가져옵니다.
 *
 * @remarks 순서와 가려짐은 그룹 상세 화면과 같습니다(`buildSlots`). 그룹이나 날짜가 없으면 `undefined`입니다.
 */
export function getMockGroupPhotos(groupId: string, date: string) {
  const group = MOCK_GROUPS.find(({ id }) => id === groupId);
  const day = group && getMockMissionDays(group).find((missionDay) => missionDay.date === date);
  if (!group || !day) return undefined;

  const photos: GroupPhoto[] = buildSlots(day, group.members, MY_ID, false).flatMap((slot, i) =>
    slot.kind === 'photo'
      ? [
          {
            id: slot.id,
            authorName: slot.name,
            authorAvatarUrl: slot.photo,
            url: slot.photo,
            isMine: slot.id === MY_ID,
            isLocked: slot.isLocked,
            ...PHOTO_EXTRAS[i % PHOTO_EXTRAS.length],
          },
        ]
      : [],
  );
  return { groupName: group.name, photos };
}
