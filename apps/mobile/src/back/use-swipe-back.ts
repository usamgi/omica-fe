import { Platform } from 'react-native';
import { usePanGesture } from 'react-native-gesture-handler';

import { isSwipeBack, SWIPE_BACK_EDGE_WIDTH } from '@/lib/swipe-back';

/**
 * @description iOS에서 화면 왼쪽 끝을 오른쪽으로 밀었다 놓으면 `onBack`을 부릅니다. Android는 뒤로 가기 버튼이 있어 꺼 둡니다.
 *
 * @remarks
 * 손가락을 따라 화면이 밀리지는 않고, 놓은 뒤에 한 번 부릅니다. 위아래로 먼저 움직이면 웹의 스크롤로 넘깁니다.
 * @returns 화면 전체를 감싼 `GestureDetector`에 넘길 제스처
 * @internal
 */
export function useSwipeBack(onBack: () => void) {
  return usePanGesture({
    enabled: Platform.OS === 'ios',
    runOnJS: true,
    hitSlop: { left: 0, width: SWIPE_BACK_EDGE_WIDTH },
    activeOffsetX: 10,
    failOffsetX: -10,
    failOffsetY: [-15, 15],
    onDeactivate: ({ canceled, translationX, velocityX }) => {
      if (!canceled && isSwipeBack(translationX, velocityX)) onBack();
    },
  });
}
