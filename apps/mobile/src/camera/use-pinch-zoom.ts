import { useEffect, useRef, useState } from 'react';
import { usePinchGesture } from 'react-native-gesture-handler';

import { followZoomRatio, pinchZoomRatio } from '@/lib/camera-zoom';

/**
 * @description 두 손가락으로 바꾸는 배율. 손가락이 정한 배율을 프레임마다 부드럽게 따라갑니다.
 *
 * @param initialRatio 처음 배율. 처음 그려질 때만 읽습니다.
 * @returns 지금 배율 `ratio`와, `GestureDetector`에 넘길 `pinch`
 * @internal
 */
export function usePinchZoom(initialRatio: number) {
  const [ratio, setRatio] = useState(initialRatio);
  const currentRatio = useRef(initialRatio);
  const targetRatio = useRef(initialRatio);
  const startRatio = useRef(initialRatio);
  const frameId = useRef<number | null>(null);

  useEffect(
    () => () => {
      if (frameId.current !== null) cancelAnimationFrame(frameId.current);
    },
    [],
  );

  function follow() {
    currentRatio.current = followZoomRatio(currentRatio.current, targetRatio.current);
    setRatio(currentRatio.current);

    const hasArrived = currentRatio.current === targetRatio.current;
    frameId.current = hasArrived ? null : requestAnimationFrame(follow);
  }

  const pinch = usePinchGesture({
    runOnJS: true,
    onActivate: () => {
      startRatio.current = currentRatio.current;
    },
    onUpdate: ({ scale }) => {
      targetRatio.current = pinchZoomRatio(startRatio.current, scale);
      if (frameId.current === null) frameId.current = requestAnimationFrame(follow);
    },
  });

  return { ratio, pinch };
}
