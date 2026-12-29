import { TOAST_BOTTOM_OFFSET, useToastBottomOffset } from '@/shared/ui/toast';

interface BottomCtaSecondaryAction {
  label: string;
  onClick: () => void;
}

interface BottomCtaProps {
  label: string;
  onClick: () => void;
  disabled?: boolean;
  /**
   * 처리 중이면 `true`. 글자 대신 스피너가 돌고 누를 수 없습니다. `disabled`와 달리 살먼색을 유지합니다.
   * @default false
   */
  isLoading?: boolean;
  /** 넘기면 버튼 아래에 회색 글자 링크가 생깁니다. 시안의 Type=Sub Link입니다. */
  secondaryAction?: BottomCtaSecondaryAction;
}

/**
 * @description 화면 맨 아래의 큰 버튼 영역. 시안의 Bottom CTA입니다.
 *
 * @remarks
 * 버튼 뒤로 위에서 아래로 진해지는 Grey/50 바탕을 깔아, 위 내용이 버튼 뒤로 지나가도 버튼은 늘 Grey/50 위에 놓입니다.
 * 보조 링크가 없으면(Type=Default) 버튼 아래에 24px을 띄우고, 있으면(Type=Sub Link) 그 자리에 58px 칸의 링크를 둡니다.
 * 화면에 있는 동안 토스트를 이 영역 바로 위로 올립니다.
 * @name BottomCta
 */
export function BottomCta({
  label,
  onClick,
  disabled = false,
  isLoading = false,
  secondaryAction,
}: BottomCtaProps) {
  useToastBottomOffset(
    secondaryAction ? TOAST_BOTTOM_OFFSET.bottomCtaWithLink : TOAST_BOTTOM_OFFSET.bottomCta,
  );

  // 그라데이션 지점은 시안 값. 두 Type 모두 버튼 아랫단부터 불투명이 되도록 영역 높이에 맞춘 비율이다
  const layout = secondaryAction
    ? 'via-29% to-43% pb-[env(safe-area-inset-bottom)]'
    : 'via-36% to-54% pb-[calc(1.5rem+env(safe-area-inset-bottom))]';

  return (
    <div className={`bg-linear-to-b from-grey-50/0 via-grey-50/75 to-grey-50 px-4 pt-3 ${layout}`}>
      <button
        type="button"
        disabled={disabled || isLoading}
        aria-busy={isLoading}
        onClick={onClick}
        className={`relative flex h-14 w-full items-center justify-center rounded-full bg-salmon-600 text-body-m-semibold ${isLoading ? 'text-transparent' : 'text-white disabled:bg-grey-100 disabled:text-grey-400'}`}
      >
        {label}
        {isLoading ? (
          <span aria-hidden className="absolute inset-0 flex items-center justify-center">
            <span className="size-5.5 animate-spin rounded-full border-[2.5px] border-white/40 border-t-white [animation-duration:700ms] motion-reduce:[animation-duration:2s]" />
          </span>
        ) : null}
      </button>
      {secondaryAction ? (
        <button
          type="button"
          onClick={secondaryAction.onClick}
          className="flex h-14.5 w-full justify-center pt-3.5 text-body-s-semibold text-grey-500"
        >
          {secondaryAction.label}
        </button>
      ) : null}
    </div>
  );
}
