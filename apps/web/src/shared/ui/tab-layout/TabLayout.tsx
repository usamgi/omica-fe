import { Outlet, useLocation, useNavigate } from 'react-router';

import { useTransitionNavigate } from '@/shared/hooks/use-transition-navigate';
import { TabBar, type Tab } from '@/shared/ui/tab-bar';
import { TOAST_BOTTOM_OFFSET, useToastBottomOffset } from '@/shared/ui/toast';

const TAB_PATHS: Record<Tab, string> = {
  home: '/home',
  camera: '/camera',
  groups: '/groups',
};

/** 하단 탭이 붙는 화면들의 틀입니다. `App.tsx`에서 이 라우트 아래에 화면을 넣으면 탭이 함께 보입니다. */
export function TabLayout() {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const transitionNavigate = useTransitionNavigate();
  const active: Tab = pathname.startsWith(TAB_PATHS.groups) ? 'groups' : 'home';
  useToastBottomOffset(TOAST_BOTTOM_OFFSET.tabBar);

  return (
    <>
      <Outlet />
      <div
        data-intro="tab-bar"
        className="fixed inset-x-4 bottom-[calc(1.5rem+env(safe-area-inset-bottom))] z-10"
      >
        <TabBar
          active={active}
          onSelect={(tab) =>
            tab === 'camera' ? transitionNavigate(TAB_PATHS[tab]) : navigate(TAB_PATHS[tab])
          }
        />
      </div>
    </>
  );
}
