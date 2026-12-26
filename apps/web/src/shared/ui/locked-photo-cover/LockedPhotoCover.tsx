import { CLOVER_MASK } from './clover-mask';

interface LockedPhotoCoverProps {
  src: string;
  /** 사진이 비치는 클로버 창의 자리와 크기. 카드 크기마다 다릅니다. */
  window: { maskPosition: string; maskSize: string };
}

/**
 * @description 가려진 사진 위를 덮는 흐린 사진과 클로버 창
 *
 * @remarks
 * 부모를 꽉 채웁니다. 부모에 `relative`(또는 `absolute`)와 넘친 부분을 자르는 처리가 있어야 합니다.
 * 화면에서 가린 것일 뿐이라 사진 주소는 그대로 드러납니다.
 * @public
 * @name LockedPhotoCover
 */
export function LockedPhotoCover({ src, window }: LockedPhotoCoverProps) {
  return (
    <>
      <img
        src={src}
        alt=""
        decoding="async"
        className="absolute -top-3.5 -left-3.5 size-[calc(100%+1.75rem)] max-w-none object-cover blur-200"
      />
      <span
        className="absolute inset-0"
        style={{ maskImage: CLOVER_MASK, maskRepeat: 'no-repeat', ...window }}
      >
        <img src={src} alt="" decoding="async" className="size-full object-cover" />
        <span className="absolute inset-0 bg-grey-50 opacity-20" />
      </span>
    </>
  );
}
