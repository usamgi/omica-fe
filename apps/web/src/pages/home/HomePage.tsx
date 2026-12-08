import { HomeTopBar } from './HomeTopBar';
import { MOCK_HAS_NEW_NOTIFICATION, MOCK_MISSION } from './mock/home';
import { TodayWord } from './today-word';

/**
 * @description 홈 화면.
 *
 * @remarks
 * 하단 탭은 `TabLayout`이 붙입니다.
 * @internal
 * @name HomePage
 */
export function HomePage() {
  return (
    <main className="relative h-full overflow-hidden bg-grey-50">
      <div className="absolute inset-x-0 top-0 z-10 flex flex-col gap-1.5 pt-[env(safe-area-inset-top)]">
        <HomeTopBar hasNewNotification={MOCK_HAS_NEW_NOTIFICATION} />
        <div className="px-4">
          <TodayWord mission={MOCK_MISSION} />
        </div>
      </div>
    </main>
  );
}
