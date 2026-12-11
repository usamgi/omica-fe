import { useEffect } from 'react';
import { useNavigate } from 'react-router';

import { setSessionExpiredHandler } from '@/shared/api/api-fetch';
import { useToast } from '@/shared/ui/toast';

/**
 * @description 로그인이 끝나 토큰을 다시 받을 수 없으면 안내와 함께 로그인 화면으로 보냅니다. 그리는 것은 없습니다.
 *
 * @remarks 라우터 안에 하나만 둡니다. 화면마다 401을 따로 처리하지 않아도 됩니다.
 * @name SessionExpiredRedirect
 */
export function SessionExpiredRedirect() {
  const navigate = useNavigate();
  const showToast = useToast();

  useEffect(() => {
    setSessionExpiredHandler(() => {
      showToast('다시 로그인해 주세요', { hasCheck: false });
      void navigate('/login', { replace: true });
    });
    return () => setSessionExpiredHandler(null);
  }, [navigate, showToast]);

  return null;
}
