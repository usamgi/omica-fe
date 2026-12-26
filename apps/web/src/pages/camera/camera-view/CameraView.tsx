import { type ReactNode, useState } from 'react';

import { FlipIcon } from '@/pages/camera/icons/FlipIcon';
import { ShutterIcon } from '@/pages/camera/icons/ShutterIcon';
import { VIEWFINDER } from '@/pages/camera/viewfinder';

import { hasAppCamera } from './app-camera';
import { CameraNotice } from './CameraNotice';
import { capturePhoto } from './capture-photo';
import { useAppCamera } from './use-app-camera';
import { type CameraStatus, type Facing, useCamera } from './use-camera';
import { usePageZoomLock } from './use-page-zoom-lock';

/** 화면이 시안보다 짧을 때 뷰파인더보다 먼저 줄어드는 여백입니다. 뷰파인더는 여백이 최소값에 닿은 뒤에야 줄어듭니다. */
const SHRINK_FIRST = 'shrink-[100]';
/** 버튼 사이 60입니다. 좁은 화면에서는 버튼(빈자리 52, 촬영 88, 전환 52, 합 12rem)을 그대로 두고 간격만 줄입니다. 버튼 크기를 바꾸면 12rem도 바꿉니다. */
const BUTTON_GAP = 'gap-[min(3.75rem,calc((100%-12rem)/2))]';
/** 전환 버튼을 누를 때마다 아이콘이 같은 방향으로 반 바퀴씩 돕니다. 누른 횟수에 곱해 쓰므로 돌아올 때 거꾸로 돌지 않습니다. */
const FLIP_TURN_DEG = 180;

interface ViewfinderProps {
  status: CameraStatus;
  onRetry: () => void;
  /** 카메라 영상, 또는 앱이 영상을 겹칠 빈자리 */
  children: ReactNode;
}

/** 3:4 뷰파인더입니다. 카메라를 켜지 못했으면 안에 안내를 띄웁니다. */
function Viewfinder({ status, onRetry, children }: ViewfinderProps) {
  return (
    <div className="[container-type:size] box-content flex aspect-3/4 min-h-0 items-start justify-center px-4">
      <div className={`${VIEWFINDER} w-[min(100cqw,75cqh)]`}>
        {children}
        {status === 'denied' || status === 'unavailable' ? (
          <CameraNotice status={status} onRetry={onRetry} />
        ) : null}
      </div>
    </div>
  );
}

interface ControllerProps {
  /** 카메라가 준비되고 찍는 중이 아닐 때 `true`. 아니면 촬영 버튼이 꺼집니다. */
  canShoot: boolean;
  /** 전환 버튼을 누른 횟수. 아이콘을 그만큼 반 바퀴씩 돌립니다. */
  flipCount: number;
  onShoot: () => void;
  onFlip: () => void;
}

/** 화면 아래의 촬영 버튼과 전환 버튼입니다. 왼쪽 빈자리는 촬영 버튼을 가운데에 두려고 남깁니다. */
function Controller({ canShoot, flipCount, onShoot, onFlip }: ControllerProps) {
  return (
    <>
      <div aria-hidden className={`h-8 min-h-3 ${SHRINK_FIRST}`} />
      <div className={`flex shrink-0 items-center justify-center px-4 ${BUTTON_GAP}`}>
        <span aria-hidden className="size-13 shrink-0" />
        <button
          type="button"
          aria-label="사진 찍기"
          disabled={!canShoot}
          onClick={onShoot}
          className="size-22 shrink-0 cursor-pointer text-salmon-600 disabled:cursor-default disabled:opacity-45"
        >
          <ShutterIcon className="size-full" />
        </button>
        <button
          type="button"
          aria-label="카메라 바꾸기"
          onClick={onFlip}
          className="size-13 shrink-0 cursor-pointer text-white"
        >
          <span
            className="block size-full transition-[rotate] duration-350 ease-screen motion-reduce:transition-none"
            style={{ rotate: `${flipCount * FLIP_TURN_DEG}deg` }}
          >
            <FlipIcon className="size-full" />
          </span>
        </button>
      </div>
      <div
        aria-hidden
        className={`h-18 min-h-[max(1rem,env(safe-area-inset-bottom))] ${SHRINK_FIRST}`}
      />
    </>
  );
}

interface CameraViewProps {
  /** 촬영 버튼을 눌러 만든 3:4 JPEG로 불립니다. 이 컴포넌트가 사라지면 카메라가 꺼집니다. */
  onCapture: (photo: Blob) => void;
}

interface CameraSourceProps extends CameraViewProps {
  flipCount: number;
  onFlip: () => void;
}

/** 전환 버튼을 누른 횟수로 카메라 방향을 정합니다. 처음은 후면입니다. */
function toFacing(flipCount: number): Facing {
  return flipCount % 2 === 0 ? 'environment' : 'user';
}

interface CameraLayoutProps extends ViewfinderProps, ControllerProps {}

/** 웹 카메라와 앱 카메라가 함께 쓰는 배치입니다. 영상은 `children`으로 받습니다. */
function CameraLayout({ status, onRetry, children, ...controller }: CameraLayoutProps) {
  return (
    <>
      <div aria-hidden className={`h-9 min-h-4 ${SHRINK_FIRST}`} />
      <Viewfinder status={status} onRetry={onRetry}>
        {children}
      </Viewfinder>
      <div aria-hidden className="min-h-0 flex-1" />
      <Controller {...controller} />
    </>
  );
}

/** 영상이 자리 잡을 때까지 덮는 막입니다. 영상을 투명하게 해서 숨기면 사파리가 보일 때에야 그리기 시작해, 작은 영상이 다시 보일 수 있습니다. 서서히 덮으면 전환하는 동안 이전 영상이 비쳐서, 덮을 때는 바로 덮고 걷을 때만 서서히 걷습니다. */
function VideoCover({ isShown }: { isShown: boolean }) {
  return (
    <div
      aria-hidden
      className={`pointer-events-none absolute inset-0 bg-grey-1000 ${isShown ? 'opacity-100' : 'opacity-0 transition-opacity duration-300 motion-reduce:transition-none'}`}
    />
  );
}

/** 브라우저의 카메라 영상을 띄우고, 영상의 한 장면을 사진으로 만듭니다. */
function WebCamera({ flipCount, onFlip, onCapture }: CameraSourceProps) {
  const [attempt, setAttempt] = useState(0);
  const [isCapturing, setIsCapturing] = useState(false);
  const facing = toFacing(flipCount);
  const { videoRef, status } = useCamera(facing, attempt);
  const isMirrored = facing === 'user';

  async function handleCapture() {
    if (!videoRef.current || isCapturing) return;

    setIsCapturing(true);
    try {
      onCapture(await capturePhoto(videoRef.current, isMirrored));
    } finally {
      setIsCapturing(false);
    }
  }

  return (
    <CameraLayout
      status={status}
      onRetry={() => setAttempt((count) => count + 1)}
      canShoot={status === 'ready' && !isCapturing}
      flipCount={flipCount}
      onShoot={() => void handleCapture()}
      onFlip={onFlip}
    >
      <video
        ref={videoRef}
        autoPlay
        muted
        playsInline
        className={`size-full object-cover ${isMirrored ? '-scale-x-100' : ''}`}
      />
      <VideoCover isShown={status !== 'ready'} />
    </CameraLayout>
  );
}

/** 앱의 네이티브 카메라를 뷰파인더 자리에 겹치고, 기기의 사진 촬영으로 찍습니다. 자리를 `size-full`로 잡으면 iOS가 높이에 테두리 두께를 더해, 영상이 아래쪽 테두리를 덮습니다. */
function AppCamera({ flipCount, onFlip, onCapture }: CameraSourceProps) {
  const [attempt, setAttempt] = useState(0);
  const { frameRef, status, isCapturing, capture } = useAppCamera({
    facing: toFacing(flipCount),
    openCount: flipCount + attempt,
    onCapture,
  });
  usePageZoomLock();

  return (
    <CameraLayout
      status={status}
      onRetry={() => setAttempt((count) => count + 1)}
      canShoot={status === 'ready' && !isCapturing}
      flipCount={flipCount}
      onShoot={capture}
      onFlip={onFlip}
    >
      <div ref={frameRef} className="absolute inset-0" />
    </CameraLayout>
  );
}

/**
 * @description 카메라 영상을 3:4 뷰파인더에 띄우고, 촬영 버튼과 전면과 후면 전환 버튼을 두는 촬영 부분
 *
 * @remarks
 * 네이티브 카메라가 있는 앱에서는 앱의 카메라를, 그 밖에는 브라우저의 카메라를 씁니다. 처음 그려질 때 OS 팝업으로 카메라 권한을 묻고, 사라지면 카메라를 끕니다. 카메라를 바꾸거나 다시 시도하면 새 카메라가 준비될 때까지 촬영 버튼이 꺼지고, 버튼은 새로 만들지 않아 포커스가 그대로 남습니다.
 * @internal
 * @name CameraView
 */
export function CameraView({ onCapture }: CameraViewProps) {
  const [flipCount, setFlipCount] = useState(0);
  const CameraSource = hasAppCamera(navigator.userAgent) ? AppCamera : WebCamera;

  return (
    <CameraSource
      flipCount={flipCount}
      onFlip={() => setFlipCount((count) => count + 1)}
      onCapture={onCapture}
    />
  );
}
