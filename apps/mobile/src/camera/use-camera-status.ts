import type { AppCameraEvent } from '@mission/shared';
import { Camera } from 'expo-camera';
import { useCallback, useEffect, useState } from 'react';

/** 켜진 직후 렌즈를 바꾸는 사이의 화면을 가리는 시간 */
const SETTLE_MS = 250;
/** 카메라가 켜지기를 기다리는 시간. 다른 앱이 쓰고 있거나 기기 정책으로 막혔을 때 Android의 expo-camera는 오류를 알려 주지 않습니다. */
const READY_TIMEOUT_MS = 5000;

/**
 * @description 카메라 권한을 묻고, 카메라가 켜지거나 실패한 것을 웹에 알립니다.
 *
 * @remarks
 * 권한은 이 훅을 쓰는 컴포넌트가 처음 그려질 때 묻습니다. `onEvent`는 참조가 바뀌지 않아야 합니다. 바뀌면 권한을 다시 묻습니다.
 * @returns 카메라를 그려도 되는지 `canRender`, 화면에 보여도 되는지 `isSettled`, expo-camera의 준비와 오류를 전하는 `markReady`와 `markFailed`
 * @internal
 */
export function useCameraStatus(session: string, onEvent: (event: AppCameraEvent) => void) {
  const [isGranted, setIsGranted] = useState(false);
  const [isReady, setIsReady] = useState(false);
  const [isSettled, setIsSettled] = useState(false);
  const [hasFailed, setHasFailed] = useState(false);

  useEffect(() => {
    let isCancelled = false;

    Camera.requestCameraPermissionsAsync()
      .then(({ granted }) => {
        if (isCancelled) return;
        if (granted) setIsGranted(true);
        else onEvent({ type: 'denied', session });
      })
      .catch(() => {
        if (!isCancelled) onEvent({ type: 'unavailable', session });
      });

    return () => {
      isCancelled = true;
    };
  }, [onEvent, session]);

  const markFailed = useCallback(() => {
    setHasFailed(true);
    onEvent({ type: 'unavailable', session });
  }, [onEvent, session]);

  useEffect(() => {
    if (!isGranted || isReady || hasFailed) return;

    const timer = setTimeout(markFailed, READY_TIMEOUT_MS);

    return () => clearTimeout(timer);
  }, [hasFailed, isGranted, isReady, markFailed]);

  useEffect(() => {
    if (!isReady || hasFailed) return;

    const timer = setTimeout(() => {
      setIsSettled(true);
      onEvent({ type: 'ready', session });
    }, SETTLE_MS);

    return () => clearTimeout(timer);
  }, [hasFailed, isReady, onEvent, session]);

  return {
    canRender: isGranted && !hasFailed,
    isSettled,
    markReady: () => setIsReady(true),
    markFailed,
  };
}
