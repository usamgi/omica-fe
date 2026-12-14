import { useLocation, useNavigate } from 'react-router';

import { startScreenTransition } from './use-transition-navigate';

interface GoBackOptions {
  /**
   * @description `true`면 뒤로 가는 화면 전환 효과(`back`)로 감쌉니다.
   * @default false
   */
  hasTransition?: boolean;
}

/**
 * @description 이전 화면으로 돌아가는 함수를 돌려줍니다.
 *
 * @remarks
 * 주소로 바로 들어오거나 새로고침해 돌아갈 화면이 없으면, 기록을 쌓지 않고 `fallback`으로 바꿔 끼웁니다.
 * @param fallback 돌아갈 화면이 없을 때 갈 주소
 * @public
 */
export function useGoBack(fallback: string, { hasTransition = false }: GoBackOptions = {}) {
  const navigate = useNavigate();
  const isFirstScreen = useLocation().key === 'default';
  const goBack = () =>
    isFirstScreen ? void navigate(fallback, { replace: true }) : void navigate(-1);

  return hasTransition ? () => startScreenTransition('back', goBack) : goBack;
}
