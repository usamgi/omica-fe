import type { ShareGroup } from '@/pages/camera/share-step/group-order';

/** 서버가 붙기 전에 쓰는 오늘의 단어입니다. 화면 폴더끼리 import하지 않아 홈의 가짜 값과 따로 둡니다. */
export const MOCK_TODAY_WORD = '하늘';

/** 서버가 붙기 전에 쓰는 내 그룹입니다. 시안의 그룹 이름을 쓰고, 정렬이 보이도록 공유 횟수를 다르게 둡니다. */
export const MOCK_SHARE_GROUPS: ShareGroup[] = [
  { id: 'home', name: '우리집', isFavorite: true, todayCount: 4, myShareCount: 12 },
  { id: 'design', name: '21 디자인과 동기', isFavorite: true, todayCount: 4, myShareCount: 8 },
  { id: 'depromeet', name: '디프만 19기', isFavorite: true, todayCount: 3, myShareCount: 8 },
  {
    id: 'company',
    name: '회사동기 (이직드가자)',
    isFavorite: false,
    todayCount: 4,
    myShareCount: 5,
  },
  { id: 'club', name: '동아리 팀', isFavorite: false, todayCount: 2, myShareCount: 1 },
];
