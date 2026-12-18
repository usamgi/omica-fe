import { Outlet, useLocation, useNavigate } from 'react-router';

import { useTransitionNavigate } from '@/shared/hooks/use-transition-navigate';
import { TabBar, type Tab } from '@/shared/ui/tab-bar';
import { TOAST_BOTTOM_OFFSET, useToastBottomOffset } from '@/shared/ui/toast';

const TAB_PATHS: Record<Tab, string> = {
  home: '/home',
  camera: '/camera',
  groups: '/groups',
};

/** 홈의 프레임 보드가 움직이는 동안(`data-board-moving`) 탭 바를 아래로 숨기고, 표시가 떨어지면 다시 올립니다. 움직임 줄이기 설정이면 흐려지기만 합니다. */
const HIDE_WHILE_BOARD_MOVES =
  'transition-[translate,opacity] duration-300 ease-out [body:has([data-board-moving])_&]:pointer-events-none [body:has([data-board-moving])_&]:duration-200 motion-safe:[body:has([data-board-moving])_&]:translate-y-[calc(100%+1.5rem+env(safe-area-inset-bottom))] motion-reduce:[body:has([data-board-moving])_&]:opacity-0';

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
        className={`fixed inset-x-4 bottom-[calc(1.5rem+env(safe-area-inset-bottom))] z-10 ${HIDE_WHILE_BOARD_MOVES}`}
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
