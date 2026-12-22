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
 * @description 돌아갈 화면이 없는 첫 화면인지 알려 줍니다.
 *
 * @remarks
 * 첫 화면에서 주소를 `replace`로 바꾸면 `location.key`가 새로 생겨 첫 화면인지 알 수 없게 됩니다. 그때는 `state`에 `{ isFirstScreen }`을 함께 넘겨야 합니다.
 * @public
 */
export function useIsFirstScreen() {
  const { key, state } = useLocation();
  return key === 'default' || (state as { isFirstScreen?: boolean } | null)?.isFirstScreen === true;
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
  const isFirstScreen = useIsFirstScreen();
  const goBack = () =>
    isFirstScreen ? void navigate(fallback, { replace: true }) : void navigate(-1);

  return hasTransition ? () => startScreenTransition('back', goBack) : goBack;
}
