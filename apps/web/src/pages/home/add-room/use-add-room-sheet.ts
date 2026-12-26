import { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router';

import { isAfterSignup } from '@/pages/home/after-signup';
import type { HomeOverlayControl } from '@/pages/home/use-home-overlay';

/** 그룹 추가 시트. 가입을 막 마치고 들어왔으면 열린 채로 시작하고, 다시 그리거나 돌아왔을 때 또 열리지 않게 state를 지웁니다. */
export function useAddRoomSheet({ overlay, open, close, leave }: HomeOverlayControl) {
  const location = useLocation();
  const routerNavigate = useNavigate();
  const isFromSignup = isAfterSignup(location.state);
  const [isSignupOpen, setIsSignupOpen] = useState(isFromSignup);

  useEffect(() => {
    if (!isFromSignup) return;

    void routerNavigate(`${location.pathname}${location.search}`, { replace: true, state: null });
  }, [isFromSignup, location.pathname, location.search, routerNavigate]);

  return {
    isOpen: isSignupOpen || overlay?.kind === 'add-room',
    open: () => open({ kind: 'add-room' }),
    close: () => {
      setIsSignupOpen(false);
      close();
    },
    leave,
  };
}
