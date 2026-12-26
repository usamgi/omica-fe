import type { BoardPhoto, BoardReaction, HomeBoard, PhotoGroup } from '@/pages/home/home-types';

import chaewon from './photos/chaewon.jpg';
import daeun from './photos/daeun.jpg';
import doyun from './photos/doyun.jpg';
import gaeun from './photos/gaeun.jpg';
import geonu from './photos/geonu.jpg';
import gyeonghyeon from './photos/gyeonghyeon.jpg';
import haeun from './photos/haeun.jpg';
import hajun from './photos/hajun.jpg';
import hyeonu from './photos/hyeonu.jpg';
import jiho from './photos/jiho.jpg';
import jimin from './photos/jimin.jpg';
import jiu from './photos/jiu.jpg';
import junseo from './photos/junseo.jpg';
import juwon from './photos/juwon.jpg';
import me from './photos/me.jpg';
import minji from './photos/minji.jpg';
import nayun from './photos/nayun.jpg';
import sangeun from './photos/sangeun.jpg';
import seojun from './photos/seojun.jpg';
import seoyeon from './photos/seoyeon.jpg';
import siu from './photos/siu.jpg';
import soyul from './photos/soyul.jpg';
import sua from './photos/sua.jpg';
import taeyun from './photos/taeyun.jpg';
import ujin from './photos/ujin.jpg';
import yejun from './photos/yejun.jpg';
import yerin from './photos/yerin.jpg';
import yujin from './photos/yujin.jpg';
import yunseo from './photos/yunseo.jpg';

const FRIENDS: [string, string][] = [
  ['지호', jiho],
  ['경현', gyeonghyeon],
  ['유진', yujin],
  ['수아', sua],
  ['예준', yejun],
  ['다은', daeun],
  ['소율', soyul],
  ['우진', ujin],
  ['나윤', nayun],
  ['상은', sangeun],
  ['하준', hajun],
  ['시우', siu],
  ['하은', haeun],
  ['서준', seojun],
  ['민지', minji],
  ['태윤', taeyun],
  ['가은', gaeun],
  ['준서', junseo],
  ['현우', hyeonu],
  ['서연', seoyeon],
  ['윤서', yunseo],
  ['채원', chaewon],
  ['도윤', doyun],
  ['예린', yerin],
  ['지민', jimin],
  ['건우', geonu],
  ['주원', juwon],
  ['지우', jiu],
];

/** 가짜 반응이 달린 그룹. 뿅을 눌러도 아직 사진 상세로 가지 않아 어떤 값이든 됩니다. */
const MOCK_GROUP_ID = 'mock-group';
/** 모양이 서로 달라 어느 카드의 뿅인지 눈으로 구분하기 쉬운 것으로 골랐습니다. */
const MOCK_EMOJIS = ['😍', '🔥', '😂', '👍', '🥹', '☁️'];
/** 짧은 것과 8자를 넘는 것을 섞어, 말풍선 폭과 "…" 붙이기를 함께 봅니다. */
const MOCK_COMMENTS = ['뭐야?!?!', '하늘 미쳤다', '여기 어디야 진짜로', '나도 가고 싶다'];
/** 네 장에 한 장은 반응이 없어, 반응 없는 카드에는 뜨지 않는 것도 보입니다. */
const NO_REACTION_EVERY = 4;

function mockReactions(index: number): BoardReaction[] {
  if (index % NO_REACTION_EVERY === NO_REACTION_EVERY - 1) return [];

  return [
    { kind: 'emoji', emoji: MOCK_EMOJIS[index % MOCK_EMOJIS.length], groupId: MOCK_GROUP_ID },
    { kind: 'emoji', emoji: MOCK_EMOJIS[(index + 2) % MOCK_EMOJIS.length], groupId: MOCK_GROUP_ID },
    { kind: 'comment', text: MOCK_COMMENTS[index % MOCK_COMMENTS.length], groupId: MOCK_GROUP_ID },
  ];
}

const MOCK_GROUPS: PhotoGroup[] = [
  {
    id: 'family',
    name: '우리 가족',
    emoji: '🏠',
    isLocked: false,
    commentCount: 0,
    reactionCount: 1,
  },
  {
    id: 'college',
    name: '대학 친구들',
    emoji: '🥳',
    isLocked: false,
    commentCount: 0,
    reactionCount: 1,
  },
  { id: 'work', name: '회사 동기', emoji: '💡', isLocked: true, commentCount: 1, reactionCount: 0 },
  {
    id: 'club',
    name: '디프만 19기',
    emoji: '🤓',
    isLocked: true,
    commentCount: 0,
    reactionCount: 0,
  },
];
/** 사진마다 올라간 그룹 수. 바로 가는 1개, 고르는 2개, 옆으로 넘기는 4개를 섞습니다. */
const MOCK_GROUP_COUNTS = [2, 4, 1] as const;

function mockGroups(index: number) {
  const groupCount = MOCK_GROUP_COUNTS[index % MOCK_GROUP_COUNTS.length];

  return { groupCount, groups: MOCK_GROUPS.slice(0, groupCount) };
}

const friendPhotos: BoardPhoto[] = FRIENDS.map(([authorName, photoUrl], index) => ({
  id: `friend-${index}`,
  authorName,
  photoUrl,
  isOpen: false,
  reactions: mockReactions(index),
  ...mockGroups(index),
}));
const openFriendPhotos = friendPhotos.map((photo) => ({ ...photo, isOpen: true }));

const myPhoto: BoardPhoto = {
  id: 'me',
  authorName: '나',
  photoUrl: me,
  isOpen: true,
  reactions: mockReactions(0),
  groupCount: 2,
  groups: MOCK_GROUPS.slice(0, 2).map((group) => ({ ...group, isLocked: false })),
  canAddGroup: true,
};

/** 개발 중에 주소의 `?mock=`으로 고르는 프레임 보드 상태입니다. */
export const MOCK_BOARDS = {
  before: { myPhoto: null, friendPhotos, friendCount: friendPhotos.length },
  after: { myPhoto, friendPhotos: openFriendPhotos, friendCount: friendPhotos.length },
  few: { myPhoto: null, friendPhotos: friendPhotos.slice(0, 3), friendCount: 3 },
  empty: { myPhoto: null, friendPhotos: [], friendCount: 0 },
} satisfies Record<string, HomeBoard>;

type MockBoardKey = keyof typeof MOCK_BOARDS;

/**
 * @description 주소의 `?mock=` 값으로 mock 프레임 보드 상태를 고릅니다. 모르는 값이면 촬영 전입니다.
 *
 * @internal
 */
export function pickMockBoard(search: string): HomeBoard {
  const key = new URLSearchParams(search).get('mock');

  return key && Object.hasOwn(MOCK_BOARDS, key)
    ? MOCK_BOARDS[key as MockBoardKey]
    : MOCK_BOARDS.before;
}
