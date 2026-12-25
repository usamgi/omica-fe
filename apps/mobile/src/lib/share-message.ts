/**
 * @description 웹이 보낸 메시지에서 공유할 PNG의 base64를 꺼냅니다.
 *
 * @remarks
 * WebView에 뜬 어느 페이지든 보낼 수 있어서, 모양이 맞지 않으면 `null`을 돌려 무시하게 합니다.
 * @internal
 */
export function readShareImage(data: string): string | null {
  try {
    const message: unknown = JSON.parse(data);
    if (typeof message !== 'object' || message === null) return null;

    const { type, base64 } = message as Record<string, unknown>;
    if (type !== 'share-image') return null;
    return typeof base64 === 'string' && base64 !== '' ? base64 : null;
  } catch {
    return null;
  }
}
