import { TOAST_BOTTOM_OFFSET, useToastBottomOffset } from '@/shared/ui/toast';

interface BottomCtaProps {
  label: string;
  onClick: () => void;
  disabled?: boolean;
}

/**
 * @description 화면 맨 아래의 큰 버튼. 시안의 Bottom CTA(Primary)입니다.
 *
 * @remarks 약관 동의와 약관 상세에서 씁니다. 다른 화면에서도 쓰게 되면 `shared/ui`로 옮깁니다. 화면에 있는 동안 토스트를 버튼 영역 바로 위로 올립니다.
 * @name BottomCta
 */
export function BottomCta({ label, onClick, disabled = false }: BottomCtaProps) {
  useToastBottomOffset(TOAST_BOTTOM_OFFSET.bottomCta);

  return (
    <div className="px-4 pt-3 pb-[env(safe-area-inset-bottom)]">
      <button
        type="button"
        disabled={disabled}
        onClick={onClick}
        className="flex h-14 w-full items-center justify-center rounded-full bg-salmon-600 text-body-m-semibold text-white disabled:bg-grey-100 disabled:text-grey-400"
      >
        {label}
      </button>
    </div>
  );
}
