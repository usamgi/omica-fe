import QRCode from 'qrcode';

/** 내려받은 이미지도 선명하도록 화면(160px)보다 크게 그립니다. */
const QR_IMAGE_WIDTH = 480;

/**
 * @description 초대 링크를 담은 QR코드를 PNG data URL로 그립니다.
 *
 * @remarks `qrcode` 라이브러리를 감싼 얇은 어댑터입니다. 브라우저의 canvas로 그리므로 테스트에서는 이 함수를 가짜로 바꿉니다.
 */
export function createInviteQrImage(link: string) {
  return QRCode.toDataURL(link, { width: QR_IMAGE_WIDTH, margin: 1 });
}
