import { APP_BACK_EVENT, type AppBackMessage } from '@mission/shared';
import { useEffect, useEffectEvent } from 'react';
import { useLocation, useNavigate } from 'react-router';

import { useGoBack } from '@/shared/hooks/use-go-back';

import { runAppBack } from './use-app-back';

/** 더 돌아갈 화면이 없는 곳. 방문 기록이 남아 있어도 앱을 끝냅니다. */
const EXIT_PATHS = ['/', '/home', '/login'];

function postBackMessage(type: AppBackMessage['type']) {
  const message: AppBackMessage = { type };
  window.ReactNativeWebView?.postMessage(JSON.stringify(message));
}

/**
 * @description 앱의 Android 뒤로 가기를 받아 팝업 닫기, 이전 화면, 앱 종료 중 하나로 잇습니다.
 *
 * @remarks
 * 열린 팝업이나 화면의 뒤로 가기 버튼(`useAppBack`)이 먼저입니다. 없으면 홈과 로그인에서는 앱을 끝내고, 그룹 탭에서는 홈으로, 나머지는 이전 화면으로 갑니다. 라우터 안에 한 번만 둡니다.
 * @internal
 * @name AppBackListener
 */
export function AppBackListener() {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const goBack = useGoBack('/home');

  const handleBack = useEffectEvent(() => {
    if (runAppBack()) return;
    if (EXIT_PATHS.includes(pathname)) postBackMessage('exit-app');
    else if (pathname === '/groups') void navigate('/home', { replace: true });
    else goBack();
  });

  useEffect(() => {
    const listener = () => handleBack();
    window.addEventListener(APP_BACK_EVENT, listener);
    postBackMessage('back-ready');
    return () => window.removeEventListener(APP_BACK_EVENT, listener);
  }, []);

  return null;
}
