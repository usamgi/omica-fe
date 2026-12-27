import type { AppCameraEvent, CameraFacing, CameraFrame } from '@mission/shared';
import { CameraView } from 'expo-camera';
import { type Ref, useImperativeHandle, useRef } from 'react';
import { Platform, StyleSheet, View } from 'react-native';
import { GestureDetector, GestureHandlerRootView } from 'react-native-gesture-handler';

import { splitZoomRatio, startZoomRatio } from '@/lib/camera-zoom';

import { takePhoto } from './take-photo';
import { useCameraStatus } from './use-camera-status';
import { usePinchZoom } from './use-pinch-zoom';

/**
 * @description 후면에 쓰는 1배 렌즈
 *
 * @remarks
 * expo-camera의 기본값은 초광각과 망원까지 묶은 카메라라, 켤 때 0.5배가 보이고 가까이 대거나 줌할 때 렌즈가 바뀌며 화면이 움찔합니다. 렌즈를 하나로 고정하는 대신 아주 가까운 물건에는 초점이 맞지 않습니다.
 */
const BACK_LENS = 'AVCaptureDeviceTypeBuiltInWideAngleCamera';

/** 부모가 `ref`로 부르는 동작 */
export interface NativeCameraHandle {
  /** 한 장 찍어 `photo`나 `capture-failed`를 `onEvent`로 보냅니다. 던지지 않습니다. */
  capture: () => Promise<void>;
}

interface NativeCameraProps {
  ref: Ref<NativeCameraHandle>;
  /** 카메라를 켤 때마다 다른 값. `onEvent`로 보내는 소식에 그대로 담깁니다. */
  session: string;
  facing: CameraFacing;
  frame: CameraFrame;
  /** 카메라 소식을 웹에 전합니다. 참조가 바뀌지 않아야 합니다. */
  onEvent: (event: AppCameraEvent) => void;
}

/**
 * @description 웹 촬영 화면의 뷰파인더 자리에 겹쳐 띄우고 두 손가락으로 줌하는 네이티브 카메라
 *
 * @remarks
 * 버튼과 안내는 웹이 그리므로, 준비되기 전이나 권한이 없을 때, 카메라에 오류가 났을 때는 비워 둡니다. `session`이 바뀌면 호출부가 `key`로 새로 그려야 합니다. expo-camera는 준비 완료를 처음 한 번만 알려 줍니다.
 * @internal
 * @name NativeCamera
 */
export function NativeCamera({ ref, session, facing, frame, onEvent }: NativeCameraProps) {
  const cameraRef = useRef<CameraView>(null);
  const { canRender, isSettled, markReady, markFailed } = useCameraStatus(session, onEvent);
  const { ratio, pinch } = usePinchZoom(startZoomRatio(facing, Platform.OS));
  const { zoom, crop } = splitZoomRatio(ratio, Platform.OS);

  useImperativeHandle(
    ref,
    () => ({
      capture: async () => {
        try {
          if (!cameraRef.current) throw new Error('카메라가 켜지지 않음');
          onEvent({ type: 'photo', session, base64: await takePhoto(cameraRef.current, crop) });
        } catch {
          onEvent({ type: 'capture-failed', session });
        }
      },
    }),
    [crop, onEvent, session],
  );

  if (!canRender) return null;

  const { x, y, width, height, radius } = frame;

  return (
    <GestureHandlerRootView
      style={[styles.frame, { left: x, top: y, width, height, opacity: isSettled ? 1 : 0 }]}
    >
      {/* Android의 GestureHandlerRootView는 borderRadius와 overflow를 무시해서 View가 자른다 */}
      <View style={[styles.clip, { borderRadius: radius }]}>
        <GestureDetector gesture={pinch}>
          <CameraView
            ref={cameraRef}
            style={[StyleSheet.absoluteFill, { transform: [{ scale: crop }] }]}
            facing={facing === 'user' ? 'front' : 'back'}
            mirror={facing === 'user'}
            ratio="4:3"
            selectedLens={facing === 'user' ? undefined : BACK_LENS}
            zoom={zoom}
            onCameraReady={markReady}
            onMountError={markFailed}
          />
        </GestureDetector>
      </View>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  frame: { position: 'absolute' },
  clip: { flex: 1, overflow: 'hidden' },
});
