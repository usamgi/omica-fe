import type { InviteDetail } from '@/services/invites/invite-types';

/**
 * @description 입력한 초대 링크나 코드에서 코드만 꺼냅니다.
 *
 * @remarks 링크(`https://omica.app/i/AB12CD34`)면 주소의 마지막 칸을, 아니면 앞뒤 빈칸을 뗀 입력을 코드로 봅니다.
 */
export function parseInviteCode(input: string) {
  const trimmed = input.trim();
  if (!trimmed.includes('/')) return trimmed;

  const path = trimmed.split(/[?#]/)[0];
  return path.split('/').filter(Boolean).at(-1) ?? '';
}

/** 초대 그룹에 들어갈 수 없으면 그 까닭을, 들어갈 수 있으면 `null`을 돌려줍니다. */
export function getInviteBlockMessage(invite: InviteDetail) {
  if (!invite.isValid) return '유효하지 않은 초대 코드예요';
  if (invite.isJoined) return '이미 참여한 그룹이에요';
  if (invite.isFull) return '인원이 가득 찬 그룹이에요';
  return null;
}

/** 참여 흐름의 다음 화면 주소. 화면 사이로 코드를 주소에 실어 넘깁니다. */
export function joinStepPath(step: 'confirm' | 'nickname' | 'done', code: string) {
  return `/groups/join/${step}?code=${encodeURIComponent(code)}`;
}

/** 초대 링크(`/invite/:code`)로 들어와 그룹 참여 확인에 갈 때 라우터 state로 넘깁니다. 뒤로 가기가 링크 밖이 아니라 홈으로 가게 합니다. */
export const FROM_INVITE_LINK_STATE = { fromInviteLink: true };

/** 초대 링크로 들어왔는지 라우터 state로 봅니다. */
export function isFromInviteLink(state: unknown) {
  return typeof state === 'object' && state !== null && 'fromInviteLink' in state;
}
