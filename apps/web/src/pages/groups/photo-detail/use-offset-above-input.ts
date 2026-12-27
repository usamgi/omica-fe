import { useEffect, useState, type RefObject } from 'react';

/** 사진 묶음과 키보드 위 입력창 사이 간격(px). 이모티콘 줄과 입력 줄 사이 간격과 같습니다. */
const INPUT_GAP = 16;
/** 키보드와 입력창이 0.25초 동안 움직이므로, 다 멈춘 뒤에 한 번 더 잽니다. */
const SETTLE_MS = 300;

/**
 * @description 키보드 위에 뜬 입력창 바로 위까지 사진 묶음을 내릴 거리(px)를 돌려줍니다.
 *
 * @remarks
 * iOS는 키보드가 올라오면 입력창이 있던 화면 맨 아래가 보이도록 페이지를 밀어 올립니다. 입력창은 키보드 위로 옮겨 가므로, 밀린 만큼 사진과 입력창 사이가 빕니다.
 * 두 위치를 직접 재서 그 빈 만큼을 돌려줍니다. 사진이 이미 입력창 바로 위에 있으면 0입니다.
 * @param contentRef 돌려준 거리만큼 옮겨 그릴 사진 묶음. 부모는 옮기지 않아야 합니다. 움직이는 중에도 흔들리지 않게 부모 자리와 묶음 높이로 잽니다.
 * @param input 키보드 위에 뜬 입력창. 키보드가 내려가 있으면 `null`
 */
export function useOffsetAboveInput(
  contentRef: RefObject<HTMLElement | null>,
  input: HTMLElement | null,
) {
  const [offset, setOffset] = useState(0);

  useEffect(() => {
    if (!input) return;

    let timer: ReturnType<typeof setTimeout> | undefined;
    const measure = () => {
      const content = contentRef.current;
      const parent = content?.parentElement;
      if (!content || !parent) return;
      const bottom = parent.getBoundingClientRect().top + content.offsetHeight;
      const space = input.getBoundingClientRect().top - INPUT_GAP - bottom;
      setOffset(Math.max(0, Math.round(space)));
    };
    const measureNowAndSettled = () => {
      measure();
      clearTimeout(timer);
      timer = setTimeout(measure, SETTLE_MS);
    };
    const frame = requestAnimationFrame(measureNowAndSettled);

    const viewport = window.visualViewport;
    viewport?.addEventListener('resize', measureNowAndSettled);
    viewport?.addEventListener('scroll', measureNowAndSettled);
    window.addEventListener('scroll', measureNowAndSettled);
    // 한마디가 여러 줄로 늘면 입력창이 위로 자란다
    const observer =
      typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(measureNowAndSettled);
    observer?.observe(input);

    return () => {
      cancelAnimationFrame(frame);
      clearTimeout(timer);
      viewport?.removeEventListener('resize', measureNowAndSettled);
      viewport?.removeEventListener('scroll', measureNowAndSettled);
      window.removeEventListener('scroll', measureNowAndSettled);
      observer?.disconnect();
    };
  }, [contentRef, input]);

  return input ? offset : 0;
}
