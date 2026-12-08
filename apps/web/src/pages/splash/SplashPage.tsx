import { useEffect } from 'react';
import { Navigate, useNavigate } from 'react-router';

import { OmicaLogoIcon } from '@/shared/icons';

import { isInApp } from './is-in-app';

/** 아직 기다릴 로딩이 없어 정해진 시간만 보여 준다. 로그인 상태 확인 API가 붙으면 그 응답을 기다린다 */
export const SPLASH_DURATION_MS = 1500;

/**
 * @description 브라우저로 처음 들어오면 잠깐 보이는 스플래시. 앱 안에서는 네이티브 스플래시가 대신하므로 바로 로그인으로 보냅니다.
 *
 * @name SplashPage
 */
export function SplashPage() {
  const navigate = useNavigate();
  const inApp = isInApp(navigator.userAgent);

  useEffect(() => {
    if (inApp) return;

    const timer = setTimeout(() => navigate('/login', { replace: true }), SPLASH_DURATION_MS);
    return () => clearTimeout(timer);
  }, [inApp, navigate]);

  if (inApp) return <Navigate to="/login" replace />;

  return (
    <main className="flex h-full items-center justify-center bg-grey-50">
      <h1>
        <OmicaLogoIcon className="h-auto w-46" title="Omica" wordmarkClassName="fill-grey-900" />
      </h1>
    </main>
  );
}
