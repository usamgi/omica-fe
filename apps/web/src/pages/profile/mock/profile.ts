import type { Profile } from '@/pages/profile/profile-types';

import me from './photos/me.jpg';

/** 서버가 붙기 전에 쓰는 내 프로필입니다. */
export const MOCK_PROFILE: Profile = {
  nickname: '유진',
  avatarUrl: me,
  photoCount: 18,
};
