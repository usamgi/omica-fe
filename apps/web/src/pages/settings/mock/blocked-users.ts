import minji from '@/pages/home/mock/photos/minji.jpg';
import yujin from '@/pages/home/mock/photos/yujin.jpg';
import type { BlockedUser } from '@/pages/settings/settings-types';

/** 서버가 붙기 전의 차단 목록입니다. 최근에 차단한 사람이 앞입니다. 서준은 프로필 사진이 없습니다. */
export const MOCK_BLOCKED_USERS: BlockedUser[] = [
  { id: 'minji', nickname: '민지', avatarUrl: minji },
  { id: 'seojun', nickname: '서준', avatarUrl: null },
  { id: 'yujin', nickname: '유진', avatarUrl: yujin },
];
