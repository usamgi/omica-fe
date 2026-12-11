import type { GroupMember, GroupSettings } from '@/pages/group-settings/group-settings-types';

import doyun from './photos/doyun.jpg';
import gyeonghyeon from './photos/gyeonghyeon.jpg';
import jimin from './photos/jimin.jpg';
import me from './photos/me.jpg';
import minji from './photos/minji.jpg';

/** 서버가 붙기 전에 쓰는 그룹입니다. 주소의 그룹 id와 상관없이 늘 이 그룹을 보여 줍니다. */
export const MOCK_GROUP: GroupSettings = {
  id: 'woo3',
  createdAt: '2026-11-24',
  myNickname: '셀린',
};

/** 서버가 붙기 전에 쓰는 그룹 멤버입니다. 나를 맨 앞에 둡니다. */
export const MOCK_GROUP_MEMBERS: GroupMember[] = [
  { id: 'me', nickname: '셀린', avatarUrl: me, isMe: true },
  { id: 'gyeonghyeon', nickname: '경현', avatarUrl: gyeonghyeon, isMe: false },
  { id: 'minji', nickname: '민지', avatarUrl: minji, isMe: false },
  { id: 'jimin', nickname: '지민', avatarUrl: jimin, isMe: false },
  { id: 'doyun', nickname: '도윤', avatarUrl: doyun, isMe: false },
];
