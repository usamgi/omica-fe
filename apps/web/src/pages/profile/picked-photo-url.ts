let currentUrl: string | null = null;

/**
 * @description 앨범이나 카메라로 고른 사진을 자르기 화면에 띄울 주소로 만듭니다.
 *
 * @remarks 사진을 새로 고르면 앞서 고른 사진의 주소를 풀어 메모리에 쌓이지 않게 합니다. 자르기 화면에서 뒤로 갔다 앞으로 와도 보이도록 화면을 떠날 때는 풀지 않습니다.
 * @internal
 */
export function toPickedPhotoUrl(photo: Blob) {
  if (currentUrl) URL.revokeObjectURL(currentUrl);
  currentUrl = URL.createObjectURL(photo);

  return currentUrl;
}
