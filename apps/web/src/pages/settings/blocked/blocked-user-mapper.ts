import type { BlockedMemberResponse } from '@/services/blocks/block-types';
import type { BlockedUser } from '@/pages/settings/settings-types';

/**
 * @description 서버의 차단 목록을 화면의 차단한 사람으로 바꿉니다. 순서(최근에 차단한 순)는 그대로 둡니다.
 * @internal
 */
export function toBlockedUsers(members: BlockedMemberResponse[]): BlockedUser[] {
  return members.map(({ memberId, nickname, profileImageUrl }) => ({
    id: memberId,
    nickname,
    avatarUrl: profileImageUrl,
  }));
}

/**
 * @description 차단한 사람 수입니다. 설정의 "차단 목록"에 씁니다.
 * @internal
 */
export function countBlockedUsers(members: BlockedMemberResponse[]) {
  return members.length;
}
