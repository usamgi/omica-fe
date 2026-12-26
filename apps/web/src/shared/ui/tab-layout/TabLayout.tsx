import { Outlet, useLocation, useNavigate } from 'react-router';

import { useTransitionNavigate } from '@/shared/hooks/use-transition-navigate';
import { TabBar, type Tab } from '@/shared/ui/tab-bar';
import { TOAST_BOTTOM_OFFSET, useToastBottomOffset } from '@/shared/ui/toast';

const TAB_PATHS: Record<Tab, string> = {
  home: '/home',
  camera: '/camera',
  groups: '/groups',
};

/** 홈의 프레임 보드를 끌거나 확대하는 동안(`data-panning`) 탭 바를 화면 아래로 내리고, 손을 떼면 다시 올립니다. 키워드 카드(`TodayWord`)와 같은 시간과 곡선으로 움직입니다. */
const HIDE_WHILE_PANNING = [
  '[transition:translate_.42s_cubic-bezier(.34,1.32,.5,1)_.16s] motion-reduce:[transition:opacity_.15s]',
  '[body:has([data-panning])_&]:invisible [body:has([data-panning])_&]:pointer-events-none',
  'motion-safe:[body:has([data-panning])_&]:translate-y-[calc(7rem+env(safe-area-inset-bottom))]',
  'motion-safe:[body:has([data-panning])_&]:[transition:translate_.34s_cubic-bezier(.6,0,.8,.3),visibility_0s_.34s]',
  'motion-reduce:[body:has([data-panning])_&]:opacity-0 motion-reduce:[body:has([data-panning])_&]:[transition:opacity_.15s,visibility_0s_.15s]',
].join(' ');

/** 홈의 그룹 선택창(`data-group-select`)은 탭 바 자리에서 탭 바 모양으로 시작해 커집니다. 바꿔치기한 것이 보이지 않게 탭 바를 바로 숨깁니다. */
const HIDE_WHILE_SELECTING =
  '[body:has([data-group-select])_&]:invisible [body:has([data-group-select])_&]:pointer-events-none';

/** 하단 탭이 붙는 화면들의 틀입니다. `App.tsx`에서 이 라우트 아래에 화면을 넣으면 탭이 함께 보입니다. */
export function TabLayout() {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const transitionNavigate = useTransitionNavigate();
  const active: Tab = pathname.startsWith(TAB_PATHS.groups) ? 'groups' : 'home';
  useToastBottomOffset(TOAST_BOTTOM_OFFSET.tabBar);

  const selectTab = (tab: Tab) => {
    if (tab === 'camera') {
      transitionNavigate(TAB_PATHS.camera);
      return;
    }

    navigate(TAB_PATHS[tab]);
  };

  return (
    <>
      <Outlet />
      <div
        data-intro="tab-bar"
        className={`fixed inset-x-4 bottom-[calc(1.5rem+env(safe-area-inset-bottom))] z-10 ${HIDE_WHILE_PANNING} ${HIDE_WHILE_SELECTING}`}
      >
        <TabBar active={active} onSelect={selectTab} />
      </div>
    </>
  );
}
