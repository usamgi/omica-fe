import { TOAST_BOTTOM_OFFSET, useToastBottomOffset } from '@/shared/ui/toast';

interface BottomCtaSecondaryAction {
  label: string;
  onClick: () => void;
}

interface BottomCtaProps {
  label: string;
  onClick: () => void;
  disabled?: boolean;
  /** 넘기면 버튼 아래에 회색 글자 링크(시안의 보조 링크)가 생깁니다. */
  secondaryAction?: BottomCtaSecondaryAction;
  /**
   * 버튼 뒤로 위에서 아래로 진해지는 Grey/50 바탕을 깔 때 `true`. 위 내용이 버튼 뒤로 지나갈 때 가려 줍니다.
   * @default false
   */
  hasGradient?: boolean;
}

/**
 * @description 화면 맨 아래의 큰 버튼. 시안의 Bottom CTA(Primary)입니다.
 *
 * @remarks 화면에 있는 동안 토스트를 버튼 영역(보조 링크가 있으면 링크까지) 바로 위로 올립니다.
 * @name BottomCta
 */
export function BottomCta({
  label,
  onClick,
  disabled = false,
  secondaryAction,
  hasGradient = false,
}: BottomCtaProps) {
  useToastBottomOffset(
    secondaryAction ? TOAST_BOTTOM_OFFSET.bottomCtaWithLink : TOAST_BOTTOM_OFFSET.bottomCta,
  );

  return (
    <div
      className={`px-4 pt-3 pb-[env(safe-area-inset-bottom)] ${hasGradient ? 'bg-linear-to-b from-grey-50/0 via-grey-50/75 via-45% to-grey-50' : ''}`}
    >
      <button
        type="button"
        disabled={disabled}
        onClick={onClick}
        className="flex h-14 w-full items-center justify-center rounded-full bg-salmon-600 text-body-m-semibold text-white disabled:bg-grey-100 disabled:text-grey-400"
      >
        {label}
      </button>
      {secondaryAction ? (
        <button
          type="button"
          onClick={secondaryAction.onClick}
          className="flex h-12 w-full items-center justify-center text-body-s-semibold text-grey-500"
        >
          {secondaryAction.label}
        </button>
      ) : null}
    </div>
  );
}
