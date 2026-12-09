import { useEffect } from 'react';

import { TOAST_BOTTOM_OFFSET, useToastStore } from './toast-store';

/**
 * 이 컴포넌트가 화면에 있는 동안 토스트를 `offset`만큼 띄웁니다. 사라지면 기본값으로 돌려놓습니다.
 *
 * @remarks 화면 맨 아래에 깔리는 것(탭 바, 하단 버튼)이 부릅니다. 토스트를 띄우는 쪽은 위치를 몰라도 됩니다.
 * @param offset 안전 영역 위로 잰 px. `TOAST_BOTTOM_OFFSET`의 값을 넘깁니다.
 */
export function useToastBottomOffset(offset: number) {
  useEffect(() => {
    useToastStore.setState({ bottomOffset: offset });
    return () => useToastStore.setState({ bottomOffset: TOAST_BOTTOM_OFFSET.default });
  }, [offset]);
}
