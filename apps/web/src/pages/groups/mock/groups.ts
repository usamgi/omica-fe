import type { GroupSummary } from '@/pages/groups/group-list';
import chaewon from '@/pages/home/mock/photos/chaewon.jpg';
import daeun from '@/pages/home/mock/photos/daeun.jpg';
import doyun from '@/pages/home/mock/photos/doyun.jpg';
import gaeun from '@/pages/home/mock/photos/gaeun.jpg';
import geonu from '@/pages/home/mock/photos/geonu.jpg';
import haeun from '@/pages/home/mock/photos/haeun.jpg';

/** 그룹 API가 아직 없어서 쓰는 그룹 리스트입니다. 사진은 홈 목 사진을 빌려 씁니다. 받은 순서가 최근 들어간 순입니다. */
export const MOCK_GROUPS: GroupSummary[] = [
  {
    id: 'college',
    name: '대학 친구들',
    isFavorite: true,
    isOpen: false,
    members: [
      { id: 'chaewon', name: '채원', photo: chaewon },
      { id: 'daeun', name: '다은', photo: daeun },
      { id: 'seohyeon', name: '서현' },
      { id: 'yujin', name: '유진' },
      { id: 'yuna', name: '유나' },
      { id: 'yuri', name: '유리' },
    ],
  },
  {
    id: 'family',
    name: '우리 가족',
    isFavorite: true,
    isOpen: false,
    members: [
      { id: 'seohyeon', name: '서현' },
      { id: 'yujin', name: '유진' },
      { id: 'yuna', name: '유나' },
      { id: 'yuri', name: '유리' },
    ],
  },
  {
    id: 'company',
    name: '회사 동기',
    isFavorite: true,
    isOpen: true,
    members: [
      { id: 'doyun', name: '도윤', photo: doyun },
      { id: 'gaeun', name: '가은', photo: gaeun },
      { id: 'geonu', name: '건우', photo: geonu },
      { id: 'haeun', name: '하은', photo: haeun },
      { id: 'yujin', name: '유진' },
      { id: 'yuri', name: '유리' },
    ],
  },
];
