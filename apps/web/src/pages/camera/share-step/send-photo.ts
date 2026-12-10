/** 서버가 붙기 전 전송 대신 기다리는 시간입니다. 보내는 중에 버튼과 뒤로 가기가 막히는지 볼 수 있을 만큼만 둡니다. */
const FAKE_SEND_MS = 800;

/**
 * @description 서버가 붙기 전에 쓰는 가짜 전송
 *
 * @remarks
 * 잠깐 기다렸다가 끝납니다. 사진과 한마디는 어디에도 올리지 않습니다. 서버가 붙으면 `shared/services`의 올리기 함수로 바꿉니다.
 * @internal
 */
export function fakeSendPhoto() {
  return new Promise<void>((resolve) => {
    setTimeout(resolve, FAKE_SEND_MS);
  });
}
