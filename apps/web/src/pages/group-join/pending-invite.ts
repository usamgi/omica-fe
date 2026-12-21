import { joinStepPath } from './invite-code';

const PENDING_INVITE_KEY = 'omica.pendingInviteCode';

/**
 * @description 로그인이나 가입을 마친 뒤 이어 갈 초대 코드를 잠시 맡아 둡니다.
 *
 * @remarks 초대 링크로 들어왔는데 로그인 전이면 소셜 로그인으로 사이트를 떠났다 돌아오므로 기억해 둡니다. 같은 탭에서만 이어지도록 `sessionStorage`에 둬서, 나중에 따로 로그인할 때 예전 초대로 끌려가지 않습니다.
 */
export const pendingInvite = {
  save(code: string) {
    sessionStorage.setItem(PENDING_INVITE_KEY, code);
  },
  /** 맡아 둔 초대가 있으면 그룹 참여 확인 주소를 돌려주고 지웁니다. 없으면 `null`입니다. */
  takeConfirmPath() {
    const code = sessionStorage.getItem(PENDING_INVITE_KEY);
    sessionStorage.removeItem(PENDING_INVITE_KEY);
    return code ? joinStepPath('confirm', code) : null;
  },
};
