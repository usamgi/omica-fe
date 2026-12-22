import { useEffect } from 'react';

/**
 * @description 이 훅을 쓰는 컴포넌트가 화면에 있는 동안 페이지를 원래 크기로 되돌리고, 손가락으로 확대하지 못하게 합니다.
 *
 * @remarks
 * 앱의 카메라 영상은 페이지 확대를 따라가지 않아, 페이지가 확대되면 뷰파인더 테두리와 어긋납니다. 접근성을 위해 브라우저에서는 쓰지 않습니다.
 * @internal
 */
export function usePageZoomLock() {
  useEffect(() => {
    const viewport = document.querySelector<HTMLMetaElement>('meta[name="viewport"]');
    if (!viewport) return;

    const original = viewport.content;
    viewport.content = `${original}, maximum-scale=1`;

    return () => {
      viewport.content = original;
    };
  }, []);
}
