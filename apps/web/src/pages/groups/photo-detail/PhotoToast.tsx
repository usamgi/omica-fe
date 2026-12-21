import type { PhotoToastState } from './use-photo-toast';

/**
 * @description 사진 상세의 토스트. 사진 카드 위 끝에서 64px 아래 가운데에 뜹니다.
 *
 * @remarks 공통 토스트(화면 아래)와 자리와 모양이 달라 사진 상세에만 둡니다. 부모가 사진 카드와 같은 위 끝을 가진 `relative`여야 합니다.
 * 시트의 막(`z-40`)과 시트(`z-50`)보다 위에 떠서, 댓글 시트가 열려 있어도 흐려지지 않습니다 (ROM-04n3, 04u2).
 */
export function PhotoToast({ message, emoji, isOpen, showCount }: PhotoToastState) {
  return (
    <>
      <div role="status" aria-live="polite" className="sr-only">
        {isOpen ? <span key={showCount}>{message}</span> : null}
      </div>
      <div
        aria-hidden
        className={`pointer-events-none absolute top-16 left-1/2 z-60 flex h-10 -translate-x-1/2 items-center gap-1.5 rounded-full bg-grey-opacity-600 py-2.5 pr-4 pl-3 whitespace-nowrap inset-ring inset-ring-white-opacity-100 backdrop-blur-400 transition-[opacity,translate,scale] duration-[320ms,380ms,380ms] ease-[ease,var(--ease-bounce),var(--ease-bounce)] ${isOpen ? 'opacity-100' : 'translate-y-4 scale-96 opacity-0 motion-reduce:translate-y-0 motion-reduce:scale-100'}`}
      >
        {emoji ? (
          <span className="text-base flex size-5 items-center justify-center leading-none">
            {emoji}
          </span>
        ) : null}
        <span className="text-body-s-semibold text-white">{message}</span>
      </div>
    </>
  );
}
