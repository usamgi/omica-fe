import memberAvatar from './assets/member-avatar-mock.jpg';

/** 초대 확인 API가 아직 없어서 쓰는 참여할 그룹입니다. 시안의 값을 그대로 씁니다. */
export const JOIN_GROUP_MOCK = {
  name: '우3기',
  emoji: '🐣',
  createdDate: '개설일: 2026.11.24',
  memberCount: 5,
  memberAvatars: [memberAvatar, memberAvatar, memberAvatar],
} as const;
