import type { BoardPhoto, HomeBoard } from '@/pages/home/home-types';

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

const friendPhotos: BoardPhoto[] = FRIENDS.map(([authorName, photoUrl], index) => ({
  id: `friend-${index}`,
  authorName,
  photoUrl,
  isOpen: false,
}));
const openFriendPhotos = friendPhotos.map((photo) => ({ ...photo, isOpen: true }));

const myPhoto: BoardPhoto = { id: 'me', authorName: '나', photoUrl: me, isOpen: true };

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
