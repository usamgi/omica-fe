import { type CameraFacing, PHOTO_ASPECT } from '@mission/shared';

/**
 * @description iOS에서 카메라 센서로 당기는 최대 배율. 그 뒤는 미리보기를 확대하고 찍은 사진을 같은 만큼 잘라 냅니다.
 *
 * @remarks
 * 2배에서 센서가 읽는 방식이 바뀌며 영상의 줌이 0.2초쯤 멈췄다가 따라와 화면이 튑니다(iPhone 17 Pro에서 측정). 2배를 넘기지 않아야 합니다.
 */
const IOS_SENSOR_MAX_RATIO = 1.9;
/** 손가락으로 당길 수 있는 최대 배율. 더 당기면 잘라 낸 사진이 800px보다 작아져 뭉개집니다. */
const MAX_ZOOM_RATIO = 5;
/**
 * @description iPhone 17 Pro 카메라의 최대 배율. 배율을 expo-camera의 `zoom`으로 바꿀 때 씁니다.
 *
 * @remarks
 * iOS의 `zoom`은 기기 최대 배율의 거듭제곱인데, 최대 배율을 JS에서 읽을 수 없어 고정합니다. 최대 배율이 더 작은 기기에서는 실제 배율이 조금 작아질 뿐 센서가 2배를 넘지 않습니다.
 */
const IOS_DEVICE_MAX_RATIO = 189;
/**
 * @description iOS 전면 카메라를 켰을 때의 배율
 *
 * @remarks
 * 전면 렌즈는 넓게 찍혀서 1배로 두면 iPhone 기본 카메라보다 멀어 보입니다. iPhone 17 Pro의 두 전면 카메라 화각으로 계산한 값입니다.
 */
const IOS_FRONT_START_RATIO = 1.65;
/**
 * @description 줌이 목표 배율까지 남은 거리 중 한 프레임에 따라가는 비율
 *
 * @remarks
 * 작으면 줌이 손가락보다 늦고, 크면 줌아웃할 때 움찔합니다. 두 손가락이 가까울수록 작은 손떨림도 배율을 크게 바꾸기 때문입니다.
 */
const ZOOM_FOLLOW = 0.2;
/** 목표와의 비율 차이가 이보다 작으면 눈에 띄지 않아 목표에 바로 맞춥니다. */
const ZOOM_SNAP = 0.002;

/** 카메라를 켰을 때의 배율. iOS 전면은 당긴 채로 시작하고, 손가락을 오므리면 1배까지 넓어집니다. */
export function startZoomRatio(facing: CameraFacing, platform: string) {
  return platform === 'ios' && facing === 'user' ? IOS_FRONT_START_RATIO : 1;
}

/** 손가락을 벌린 비율(`scale`)만큼 배율을 바꾸고, 1배와 최대 배율 사이로 자릅니다. */
export function pinchZoomRatio(startRatio: number, scale: number) {
  return Math.min(MAX_ZOOM_RATIO, Math.max(1, startRatio * scale));
}

/**
 * @description 배율을 카메라가 당길 몫과 미리보기를 확대할 몫으로 나눕니다.
 *
 * @remarks
 * Android는 `crop`으로만 확대합니다. Android의 `zoom`은 기기 최대 배율에 대한 비율인데 그 배율을 JS에서 읽을 수 없어, 기기마다 다르게 당겨집니다.
 * @returns expo-camera에 넘길 `zoom`(0~1)과, 미리보기를 확대하고 사진을 잘라 낼 비율 `crop`(1 이상)
 * @internal
 */
export function splitZoomRatio(ratio: number, platform: string) {
  if (platform !== 'ios') return { zoom: 0, crop: ratio };

  const sensorRatio = Math.min(ratio, IOS_SENSOR_MAX_RATIO);
  return {
    zoom: Math.log(sensorRatio) / Math.log(IOS_DEVICE_MAX_RATIO),
    crop: ratio / sensorRatio,
  };
}

/**
 * @description 사진 가운데에서 `crop`배로 확대해 보이던 세로 3:4 영역을 구합니다.
 *
 * @remarks
 * Android는 화면이 세로로 잠겨 있어도 폰을 눕혀 찍으면 가로 사진을 주므로, 비율을 먼저 맞춥니다.
 * @internal
 */
export function centerCropRect(width: number, height: number, crop: number) {
  const portraitWidth = Math.min(width, height * PHOTO_ASPECT);
  const cropWidth = Math.round(portraitWidth / crop);
  const cropHeight = Math.round(portraitWidth / PHOTO_ASPECT / crop);

  return {
    originX: Math.floor((width - cropWidth) / 2),
    originY: Math.floor((height - cropHeight) / 2),
    width: cropWidth,
    height: cropHeight,
  };
}

/**
 * @description 띄엄띄엄 들어오는 손가락 위치 사이를 잇도록, 지금 배율에서 목표 배율로 한 프레임만큼 다가갑니다.
 *
 * @remarks
 * 배율은 차이가 아니라 비율로 느껴지므로, 당길 때와 풀 때의 빠르기가 같도록 비율로 다가갑니다.
 * @internal
 */
export function followZoomRatio(current: number, target: number) {
  const next = current * (target / current) ** ZOOM_FOLLOW;
  return Math.abs(target / next - 1) < ZOOM_SNAP ? target : next;
}
