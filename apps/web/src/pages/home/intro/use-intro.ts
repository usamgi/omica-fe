import { type RefObject, useLayoutEffect } from 'react';

import { playIntro } from './play-intro';

let hasPlayedIntro = false;

/**
 * @description 이번 홈 진입에서 인트로를 틀지 미리 알려 줍니다.
 *
 * @remarks
 * `useIntro`도 이 함수로 판단합니다. 그리기 전에 알아야 하는 쪽(단어 카드를 펼친 채 시작할지)은 처음 그릴 때 한 번 읽고, `useIntro`와 같은 `isSkipped`를 넘깁니다.
 * @param isSkipped 촬영 화면에서 보내고 돌아온 홈이면 `true`
 * @internal
 */
export function willPlayIntro(isSkipped: boolean) {
  return !isSkipped && !hasPlayedIntro;
}

/**
 * @description 홈에 들어오면 인트로를 틉니다.
 *
 * @remarks
 * 앱을 연 뒤 처음 홈에 들어올 때 한 번, 끝까지 튼 뒤에만 튼 것으로 칩니다(개발 모드에서 두 번 붙어도 사라지지 않게). 인트로가 실패해도 홈은 보이도록 에러를 콘솔에만 남깁니다.
 * @param rootRef 인트로가 움직일 요소들을 담은 화면
 * @param replayCount 0보다 커질 때마다 조건과 상관없이 다시 틉니다.
 * @param isSkipped 촬영 화면에서 보내고 돌아온 홈이면 `true`. 인트로 없이 내 사진이 내려앉아야 해서 틀지 않고, 튼 것으로 칩니다.
 * @internal
 */
export function useIntro(
  rootRef: RefObject<HTMLElement | null>,
  replayCount = 0,
  isSkipped = false,
) {
  useLayoutEffect(() => {
    if (isSkipped && replayCount === 0) {
      hasPlayedIntro = true;
      return;
    }

    const root = rootRef.current;
    const shouldPlay = replayCount > 0 || willPlayIntro(isSkipped);
    if (!root || typeof root.animate !== 'function' || !shouldPlay) return;

    try {
      return playIntro(root, () => {
        hasPlayedIntro = true;
      });
    } catch (error) {
      console.error('홈 인트로를 틀지 못했습니다.', error);
      return undefined;
    }
  }, [rootRef, replayCount, isSkipped]);
}
