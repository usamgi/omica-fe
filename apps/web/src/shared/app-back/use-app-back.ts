import { useEffect, useEffectEvent } from 'react';

const backHandlers: (() => void)[] = [];

/**
 * @description 앱에서 Android 뒤로 가기를 눌렀을 때 할 일을 정합니다.
 *
 * @remarks
 * 여러 곳에서 부르면 가장 나중에 켜진 것 하나만 불립니다. 그래서 화면 위에 연 팝업이 화면보다 먼저 닫힙니다. 켜진 곳이 없으면 `AppBackListener`가 정합니다.
 * @param isActive 팝업처럼 열려 있을 때만 받으려면 열림 상태를 넘깁니다.
 * @public
 */
export function useAppBack(onBack: () => void, isActive = true) {
  const handleBack = useEffectEvent(onBack);

  useEffect(() => {
    if (!isActive) return;

    const handler = () => handleBack();
    backHandlers.push(handler);
    return () => {
      backHandlers.splice(backHandlers.indexOf(handler), 1);
    };
  }, [isActive]);
}

/** 가장 나중에 켜진 `useAppBack`을 부릅니다. 켜진 곳이 없으면 `false`입니다. */
export function runAppBack() {
  const handler = backHandlers.at(-1);
  handler?.();
  return handler !== undefined;
}
