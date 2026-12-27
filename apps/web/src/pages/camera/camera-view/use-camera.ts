import type { CameraFacing } from '@mission/shared';
import { useEffect, useRef, useState } from 'react';

/** 카메라 방향. 후면(`environment`)과 전면(`user`)입니다. */
export type Facing = CameraFacing;
/** 카메라 상태. `denied`는 권한을 거부했을 때, `unavailable`은 그 밖의 이유로 켜지 못했을 때입니다. */
export type CameraStatus = 'starting' | 'ready' | 'denied' | 'unavailable';

/** 3:4로 잘라도 1600px을 넘게 남도록 넉넉히 요청합니다. 기기가 못 주면 가까운 값을 줍니다. */
const IDEAL_LONG_EDGE = 1920;

/** 영상 크기가 이만큼 그대로면 자리 잡은 것으로 봅니다. 아이폰 사파리는 영상을 가로로 놓았다가 세로로 고치는데, 그 사이에 보여 주면 가운데에 작게 떴다가 커집니다. */
const SETTLE_MS = 400;
const SIZE_EVENTS = ['loadedmetadata', 'loadeddata', 'resize'] as const;

interface SessionStatus {
  sessionKey: string;
  status: CameraStatus;
}

function toStatus(error: unknown): CameraStatus {
  const isDenied =
    error instanceof DOMException &&
    (error.name === 'NotAllowedError' || error.name === 'SecurityError');

  return isDenied ? 'denied' : 'unavailable';
}

function openStream(facing: Facing) {
  if (!navigator.mediaDevices?.getUserMedia) {
    return Promise.reject(new Error('getUserMedia를 쓸 수 없는 환경'));
  }

  return navigator.mediaDevices.getUserMedia({
    audio: false,
    video: { facingMode: facing, width: { ideal: IDEAL_LONG_EDGE } },
  });
}

/** 영상 크기가 자리 잡으면 `onSettled`를 한 번 부릅니다. 돌려주는 함수를 부르면 기다리기를 그만둡니다. */
function whenSizeSettled(video: HTMLVideoElement, onSettled: () => void) {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const stop = () => {
    clearTimeout(timer);
    for (const type of SIZE_EVENTS) video.removeEventListener(type, restart);
  };
  const restart = () => {
    clearTimeout(timer);
    timer = setTimeout(() => {
      stop();
      onSettled();
    }, SETTLE_MS);
  };

  for (const type of SIZE_EVENTS) video.addEventListener(type, restart);

  return stop;
}

/**
 * @description 카메라를 켜서 `videoRef`에 연결하고, 방향이 바뀌거나 이 훅을 쓰는 컴포넌트가 사라지면 이전 트랙을 모두 멈춥니다.
 *
 * @remarks
 * 권한은 처음 켤 때 OS 팝업으로 묻습니다. 방향(`facing`)이나 다시 시도 횟수(`attempt`)가 바뀌면 새 카메라의 영상 크기가 자리 잡을 때까지 `status`가 `starting`입니다. 그동안 촬영을 막고 영상을 덮어야 바꾸는 사이의 멈춘 영상이 찍히거나 작은 영상이 보이지 않습니다.
 * @param facing 후면(`environment`) 또는 전면(`user`)
 * @param attempt 다시 시도할 때마다 늘리는 횟수
 * @returns 영상을 붙일 `videoRef`와 지금 카메라의 상태 `status`
 * @internal
 */
export function useCamera(facing: Facing, attempt: number) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const sessionKey = `${facing}-${attempt}`;
  const [session, setSession] = useState<SessionStatus>({ sessionKey, status: 'starting' });

  useEffect(() => {
    let stream: MediaStream | null = null;
    let isCancelled = false;
    let stopWaiting = () => {};
    const report = (status: CameraStatus) => {
      if (!isCancelled) setSession({ sessionKey, status });
    };

    openStream(facing)
      .then((opened) => {
        const video = videoRef.current;
        if (isCancelled || !video) {
          opened.getTracks().forEach((track) => track.stop());
          return;
        }

        stream = opened;
        stopWaiting = whenSizeSettled(video, () => report('ready'));
        video.srcObject = opened;
      })
      .catch((error: unknown) => report(toStatus(error)));

    return () => {
      isCancelled = true;
      stopWaiting();
      stream?.getTracks().forEach((track) => track.stop());
    };
  }, [facing, sessionKey]);

  const status = session.sessionKey === sessionKey ? session.status : 'starting';

  return { videoRef, status };
}
