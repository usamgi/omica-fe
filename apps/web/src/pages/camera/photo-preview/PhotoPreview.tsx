import { useLayoutEffect, useRef } from 'react';

import { VIEWFINDER } from '@/pages/camera/viewfinder';

import { CaptionInput } from './CaptionInput';
import { photoRaise } from './photo-offset';
import { useCaptionKeyboard } from './use-caption-keyboard';

const RAISE_MOTION = 'transition-[translate] duration-300 ease-out motion-reduce:transition-none';

/** Android 앱의 WebView는 키보드가 뜬 순간 입력창이 가려져 있으면 화면 전체를 밉니다. 사진을 서서히 올리면 그사이에 밀려 화면이 튀었다 내려오므로 바로 올립니다. */
function raiseMotion(userAgent: string) {
  return userAgent.includes('Android') ? '' : RAISE_MOTION;
}

interface PhotoPreviewProps {
  /** 방금 찍은 사진의 object URL. 만들고 해제하는 것은 호출부가 맡습니다. */
  photoUrl: string;
  /** 지금 한마디. 호출부가 소유합니다. */
  caption: string;
  /** 한마디 글자가 바뀔 때마다 불립니다. */
  onCaptionChange: (caption: string) => void;
  /** 체크 버튼이나 키보드의 완료를 누르면 앞뒤 공백을 지운 한마디로 불립니다. */
  onDone: (caption: string) => void;
}

/**
 * @description 찍은 사진을 카메라와 같은 3:4 틀에 보이고 아래쪽에 한마디 입력을 겹쳐 두는 프리뷰
 *
 * @remarks
 * 키보드가 올라오면 사진 아래변이 키보드 위 32에 오도록 사진을 올리고, 위로 올라가 헤더와 겹치면 헤더 뒤를 어둡게 깝니다. `relative`인 부모 안에서 헤더 다음에 둡니다. 어둡게 깔기는 `z-1`이라 헤더가 그보다 높은 z-index를 가져야 헤더 글자가 가려지지 않습니다.
 * @internal
 * @name PhotoPreview
 */
export function PhotoPreview({ photoUrl, caption, onCaptionChange, onDone }: PhotoPreviewProps) {
  const keyboardHeight = useCaptionKeyboard();
  const rootRef = useRef<HTMLDivElement>(null);
  const slotRef = useRef<HTMLDivElement>(null);
  const photoRef = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const root = rootRef.current;
    const slot = slotRef.current;
    const photo = photoRef.current;
    if (!root || !slot || !photo) return;

    const photoBottom = slot.getBoundingClientRect().top + photo.offsetHeight;
    const raise = photoRaise(photoBottom, document.documentElement.clientHeight, keyboardHeight);

    photo.style.translate = `0 ${-raise}px`;
    root.toggleAttribute('data-raised', raise > 0);
  }, [keyboardHeight]);

  return (
    <div ref={rootRef} className="group/preview contents">
      <div aria-hidden className="h-9 min-h-4 shrink-[100]" />
      <div
        ref={slotRef}
        className="[container-type:size] box-content flex aspect-3/4 min-h-0 items-start justify-center px-4"
      >
        <div
          ref={photoRef}
          className={`${VIEWFINDER} w-[min(100cqw,75cqh)] ${raiseMotion(navigator.userAgent)}`}
        >
          <img src={photoUrl} alt="방금 찍은 사진" className="size-full object-cover" />
          <div className="absolute inset-x-4 bottom-4 flex justify-center">
            <CaptionInput value={caption} onChange={onCaptionChange} onDone={onDone} />
          </div>
        </div>
      </div>
      <div aria-hidden className="min-h-0 flex-1" />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-0 z-1 h-58.75 bg-linear-to-b from-grey-900 from-[23.6%] to-transparent opacity-0 transition-opacity duration-300 group-data-raised/preview:opacity-100 motion-reduce:transition-none"
      />
    </div>
  );
}
