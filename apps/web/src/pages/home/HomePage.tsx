import { useLocation } from 'react-router';

import { HomeScreen } from './HomeScreen';
import { pickMockBoard } from './mock/board';
import { MOCK_HAS_NEW_NOTIFICATION, MOCK_MISSION } from './mock/home';

/**
 * @description 홈 화면
 *
 * @remarks
 * 하단 탭은 `TabLayout`이 붙입니다. 서버가 붙기 전에는 주소의 `?mock=before|after|few|empty`로 프레임 보드 상태를 고릅니다.
 * @internal
 * @name HomePage
 */
export function HomePage() {
  const { search } = useLocation();

  return (
    <HomeScreen
      board={pickMockBoard(search)}
      mission={MOCK_MISSION}
      hasNewNotification={MOCK_HAS_NEW_NOTIFICATION}
    />
  );
}
