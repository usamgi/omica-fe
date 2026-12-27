import type { AppCameraEvent, CameraFrame } from '@mission/shared';
import { useEffect, useEffectEvent, useRef, useState } from 'react';

import { useToast } from '@/shared/ui/toast';

import { postCameraRequest, subscribeAppCamera, toPhotoBlob } from './app-camera';
import type { CameraStatus, Facing } from './use-camera';

/** `VIEWFINDER`의 둥글기(32px)에서 테두리(2px)를 뺀 값입니다. 앱의 영상이 테두리 안쪽 모서리에 맞습니다. */
const FRAME_RADIUS = 30;

type CaptureResult = Extract<AppCameraEvent, { type: 'photo' | 'capture-failed' }>;
type StatusReport = Exclude<AppCameraEvent, CaptureResult>;

interface SessionStatus {
  session: string;
  status: CameraStatus;
}

interface AppCameraOptions {
  facing: Facing;
  /** 카메라를 새로 켤 때마다 늘리는 횟수. 방향 전환과 다시 시도를 모두 셉니다. */
  openCount: number;
  /** 앱이 사진을 보내면 3:4 JPEG로 불립니다. */
  onCapture: (photo: Blob) => void;
}

function toFrame(element: HTMLElement): CameraFrame {
  const { x, y, width, height } = element.getBoundingClientRect();

  return { x, y, width, height, radius: FRAME_RADIUS };
}

/**
 * @description 앱의 네이티브 카메라를 `frameRef` 자리에 띄우고, 이 훅을 쓰는 컴포넌트가 사라지면 끕니다.
 *
 * @remarks
 * 앱의 영상은 웹 화면 위에 겹쳐집니다. 준비된 뒤에는 `frameRef` 자리에 웹이 그린 것이 보이지 않습니다. 찍지 못하면 토스트로 알립니다.
 * @returns 영상을 띄울 자리 `frameRef`, 카메라 상태 `status`, 찍는 중인지 `isCapturing`, 한 장 찍는 `capture`
 * @internal
 */
export function useAppCamera({ facing, openCount, onCapture }: AppCameraOptions) {
  const showToast = useToast();
  const frameRef = useRef<HTMLDivElement>(null);
  const session = String(openCount);
  const [reported, setReported] = useState<SessionStatus>({ session, status: 'starting' });
  const [capturingSession, setCapturingSession] = useState<string | null>(null);

  /** 켜는 사이에 크기는 그대로인 채 자리만 옮겨질 수 있어, 준비된 뒤에도 한 번 더 부릅니다. */
  const openCamera = useEffectEvent((element: HTMLElement) => {
    postCameraRequest({ type: 'camera-open', session, facing, frame: toFrame(element) });
  });

  /** 찍는 중에 카메라를 바꿨으면 이전 카메라의 결과는 버립니다. */
  const finishCapture = useEffectEvent((result: CaptureResult) => {
    if (result.session !== capturingSession) return;

    setCapturingSession(null);
    if (result.session !== session) return;

    if (result.type === 'photo') onCapture(toPhotoBlob(result.base64));
    else showToast('사진을 찍지 못했어요. 다시 찍어 주세요', { hasCheck: false });
  });

  const updateStatus = useEffectEvent((report: StatusReport) => {
    if (report.session !== session) return;

    if (report.type === 'ready' && frameRef.current) openCamera(frameRef.current);
    setReported({ session, status: report.type });
  });

  useEffect(
    () =>
      subscribeAppCamera((event) => {
        if (event.type === 'photo' || event.type === 'capture-failed') finishCapture(event);
        else updateStatus(event);
      }),
    [],
  );

  useEffect(() => {
    const element = frameRef.current;
    if (!element) return;

    openCamera(element);

    const observer = new ResizeObserver(() => openCamera(element));
    observer.observe(element);

    return () => observer.disconnect();
  }, [session]);

  useEffect(() => () => postCameraRequest({ type: 'camera-close' }), []);

  function capture() {
    setCapturingSession(session);
    postCameraRequest({ type: 'camera-capture', session });
  }

  return {
    frameRef,
    status: reported.session === session ? reported.status : 'starting',
    isCapturing: capturingSession === session,
    capture,
  };
}
