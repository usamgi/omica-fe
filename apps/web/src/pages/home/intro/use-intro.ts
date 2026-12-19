import { type RefObject, useEffectEvent, useLayoutEffect } from 'react';

import { playIntro } from './play-intro';

let hasPlayedIntro = false;

/**
 * @description 이번 홈 진입에서 인트로를 틀지 정합니다.
 *
 * @remarks
 * 서버가 오늘 키워드를 봤다고 기록해 두었으면 틀지 않습니다. 기록을 모르면(가짜 보드) 앱을 연 뒤 처음 들어올 때 한 번 틉니다. 처음 그릴 때 한 번 읽어 `useIntro`의 `isEntry`로 넘깁니다.
 * @param isSkipped 촬영 화면에서 보내고 돌아온 홈이면 `true`
 * @param hasSeen 서버의 "키워드 봄" 기록. 모르면 넘기지 않습니다.
 * @internal
 */
export function willPlayIntro(isSkipped: boolean, hasSeen?: boolean) {
  if (isSkipped) return false;

  return hasSeen === undefined ? !hasPlayedIntro : !hasSeen;
}

interface IntroOptions {
  /** 처음 들어올 때 틀지. `willPlayIntro`로 정한 값을 넘깁니다. */
  isEntry: boolean;
  /**
   * @description 0보다 커질 때마다 조건과 상관없이 다시 틉니다.
   * @default 0
   */
  replayCount?: number;
  /**
   * @description 촬영 화면에서 보내고 돌아온 홈이면 `true`. 인트로 없이 내 사진이 내려앉아야 해서 틀지 않고, 본 것으로 칩니다.
   * @default false
   */
  isSkipped?: boolean;
  /** 끝까지 틀었거나 보내고 돌아와 건너뛰었을 때 불립니다. 서버에 "키워드 봄"을 남깁니다. */
  onSeen?: () => void;
}

/**
 * @description 홈에 들어오면 인트로를 틉니다.
 *
 * @remarks
 * 끝까지 튼 뒤에만 본 것으로 칩니다(개발 모드에서 두 번 붙어도 사라지지 않게). 인트로가 실패해도 홈은 보이도록 에러를 콘솔에만 남깁니다.
 * @param rootRef 인트로가 움직일 요소들을 담은 화면
 * @internal
 */
export function useIntro(
  rootRef: RefObject<HTMLElement | null>,
  { isEntry, replayCount = 0, isSkipped = false, onSeen }: IntroOptions,
) {
  const markSeen = useEffectEvent(() => {
    hasPlayedIntro = true;
    onSeen?.();
  });

  useLayoutEffect(() => {
    if (isSkipped && replayCount === 0) {
      markSeen();
      return;
    }

    const root = rootRef.current;
    const shouldPlay = replayCount > 0 || isEntry;
    if (!root || typeof root.animate !== 'function' || !shouldPlay) return;

    try {
      return playIntro(root, () => markSeen());
    } catch (error) {
      console.error('홈 인트로를 틀지 못했습니다.', error);
      return undefined;
    }
  }, [rootRef, replayCount, isSkipped, isEntry]);
}
