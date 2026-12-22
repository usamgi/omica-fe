import { buildSlots } from '@/pages/groups/mission-day';
import { MOCK_GROUPS } from '@/pages/groups/mock/groups';
import { getMockMissionDays, MY_ID } from '@/pages/groups/mock/mission-days';
import gyeonghyeon from '@/pages/home/mock/photos/gyeonghyeon.jpg';
import jiho from '@/pages/home/mock/photos/jiho.jpg';
import me from '@/pages/home/mock/photos/me.jpg';
import minji from '@/pages/home/mock/photos/minji.jpg';
import sangeun from '@/pages/home/mock/photos/sangeun.jpg';

import type {
  GroupPhoto,
  PhotoComment,
  PhotoSticker,
  StickerAuthor,
} from '@/pages/groups/photo-detail/group-photo';

type PhotoExtra = Pick<GroupPhoto, 'timeText' | 'caption' | 'stickers'> & {
  /** 오래된 순 */
  comments: PhotoComment[];
};

/** 나. 내가 붙이는 이모티콘의 말풍선에 보입니다. 내 정보 API가 붙기 전까지 씁니다. */
const ME: StickerAuthor = { memberId: MY_ID, name: '지우', avatarUrl: me };

const JONGYEON: StickerAuthor = { memberId: 'jongyeon', name: '종연', avatarUrl: jiho };
const MINJI: StickerAuthor = { memberId: 'minji', name: '민지', avatarUrl: minji };
const GYEONGHYEON: StickerAuthor = {
  memberId: 'gyeonghyeon',
  name: '경현',
  avatarUrl: gyeonghyeon,
};
const SANGEUN: StickerAuthor = { memberId: 'sangeun', name: '상은', avatarUrl: sangeun };

/** 시안 ROM-04의 이모티콘 자리를 사진 비율로 옮긴 값. 😮의 붙인 사람은 시안 ROM-04o 그대로입니다. */
const CHRISTMAS_STICKERS: PhotoSticker[] = [
  {
    id: 's1',
    emoji: '😮',
    x: 0.168,
    y: 0.235,
    isMine: false,
    author: JONGYEON,
    timeText: '1시간 전',
  },
  { id: 's2', emoji: '⭐', x: 0.94, y: 0.057, isMine: false, author: MINJI, timeText: '방금' },
  {
    id: 's3',
    emoji: '🎀',
    x: 0.703,
    y: 0.288,
    isMine: false,
    author: GYEONGHYEON,
    timeText: '20분 전',
  },
  {
    id: 's4',
    emoji: '🎀',
    x: 0.946,
    y: 0.657,
    isMine: false,
    author: GYEONGHYEON,
    timeText: '20분 전',
  },
  {
    id: 's5',
    emoji: '🔴',
    x: 0.946,
    y: 0.436,
    isMine: false,
    author: SANGEUN,
    timeText: '40분 전',
  },
  {
    id: 's6',
    emoji: '🟢',
    x: 0.632,
    y: 0.578,
    isMine: false,
    author: SANGEUN,
    timeText: '40분 전',
  },
  { id: 's7', emoji: '🎀', x: 0.054, y: 0.684, isMine: false, author: MINJI, timeText: '1시간 전' },
];

/** 시안 ROM-04d의 댓글을 오래된 순으로 둔 값 */
const CHRISTMAS_COMMENTS: PhotoComment[] = [
  {
    id: 'c1',
    author: JONGYEON,
    text: '노랑을 트리 불빛으로 찍을 줄은 몰랐다 ㅋㅋ',
    timeText: '1시간 전',
    isMine: false,
  },
  {
    id: 'c2',
    author: SANGEUN,
    text: '벌써 크리스마스면 내 노랑은 은행잎인데 🍂',
    timeText: '40분 전',
    isMine: false,
  },
  {
    id: 'c3',
    author: GYEONGHYEON,
    text: '여기 어디야? 주말에 가볼래',
    timeText: '20분 전',
    isMine: false,
  },
  { id: 'c4', author: MINJI, text: '불빛 노랑 인정 👍', timeText: '방금', isMine: false },
];

/** 사진마다 돌려 가며 붙이는 시간, 한마디, 이모티콘, 댓글 */
const PHOTO_EXTRAS: PhotoExtra[] = [
  {
    timeText: '2시간 전',
    caption: '벌써 크리스마스라고 ?!',
    stickers: CHRISTMAS_STICKERS,
    comments: CHRISTMAS_COMMENTS,
  },
  {
    timeText: '3시간 전',
    caption: '오늘 하늘 진짜 맑다',
    stickers: [
      { id: 's1', emoji: '😍', x: 0.3, y: 0.4, isMine: true, author: ME, timeText: '30분 전' },
      {
        id: 's2',
        emoji: '👍',
        x: 0.7,
        y: 0.55,
        isMine: false,
        author: MINJI,
        timeText: '2시간 전',
      },
    ],
    comments: [
      { id: 'c1', author: MINJI, text: '양말 너무 귀엽다', timeText: '1시간 전', isMine: false },
    ],
  },
  { timeText: '5시간 전', stickers: [], comments: [] },
];

/**
 * @description 그룹 API가 없어서 쓰는 사진 상세 목록입니다. 그룹 상세의 목 데이터에서 그날 올린 사진을 가져옵니다.
 *
 * @remarks 순서와 가려짐은 그룹 상세 화면과 같습니다(`buildSlots`). `me`는 새로 붙이는 이모티콘과 남기는 댓글의 주인입니다. `comments`는 사진 id마다 오래된 순 댓글입니다. 그룹이나 날짜가 없으면 `undefined`입니다.
 */
export function getMockGroupPhotos(groupId: string, date: string) {
  const group = MOCK_GROUPS.find(({ id }) => id === groupId);
  const day = group && getMockMissionDays(group).find((missionDay) => missionDay.date === date);
  if (!group || !day) return undefined;

  const comments: Record<string, PhotoComment[]> = {};
  const photos: GroupPhoto[] = buildSlots(day, group.members, MY_ID, false).flatMap((slot, i) => {
    if (slot.kind !== 'photo') return [];
    const { comments: photoComments, ...extra } = PHOTO_EXTRAS[i % PHOTO_EXTRAS.length];
    comments[slot.id] = photoComments;
    return [
      {
        id: slot.id,
        authorId: slot.id,
        authorName: slot.name,
        authorAvatarUrl: slot.photo,
        url: slot.photo,
        isMine: slot.id === MY_ID,
        isLocked: slot.isLocked,
        commentCount: photoComments.length,
        ...extra,
      },
    ];
  });
  return { groupName: group.name, photos, comments, previousCommentCounts: {}, me: ME };
}
