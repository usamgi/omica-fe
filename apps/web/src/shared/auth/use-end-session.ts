import { useQueryClient } from '@tanstack/react-query';

import { revokeSession } from '@/shared/api/api-fetch';
import { stopAppPush } from '@/shared/push/app-push';
import { recentEmojiStorage } from '@/shared/stores/recent-emoji-storage';

import { tokenStorage } from './token-storage';

/**
 * @description 이 기기의 로그인을 끝내는 함수를 돌려줍니다. 서버에 로그인을 끊어 달라고 보내고, 로그인 토큰과 화면 데이터 캐시, 최근 쓴 이모티콘을 모두 지웁니다.
 *
 * @remarks
 * 캐시를 지우지 않으면 새로고침 없이 다른 계정으로 로그인했을 때 이전 계정의 데이터가 잠깐 보입니다.
 * 로그인 화면으로 넘기는 `navigate` 다음에, 같은 이벤트 안에서 부릅니다. 먼저 부르면 지금 화면의 쿼리가 토큰 없이 다시 읽다가 "다시 로그인해 주세요"를 띄웁니다.
 * @public
 */
export function useEndSession() {
  const queryClient = useQueryClient();

  return () => {
    revokeSession();
    stopAppPush();
    tokenStorage.clear();
    queryClient.clear();
    recentEmojiStorage.clear();
  };
}
