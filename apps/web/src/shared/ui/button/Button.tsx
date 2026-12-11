import type { ComponentProps } from 'react';

const VARIANT_CLASS = {
  /** 살먼색 주 버튼. `disabled`면 회색으로 바뀝니다. */
  primary: 'bg-salmon-600 text-white disabled:bg-grey-100 disabled:text-grey-400',
  /** 카카오 노란 버튼 */
  kakao: 'bg-[#fee500] text-grey-900',
  /** 흰 바탕에 옅은 테두리 */
  outline: 'border border-grey-100 bg-white text-grey-900',
  /** Apple 로그인 검은 버튼 */
  apple: 'bg-[#1f2124] text-white',
} as const;

type ButtonProps = Omit<ComponentProps<'button'>, 'className'> & {
  /** @default 'primary' */
  variant?: keyof typeof VARIANT_CLASS;
};

/** 부모 폭을 꽉 채우는 높이 56px 버튼입니다. 아이콘을 글자 앞에 함께 넣을 수 있습니다. */
export function Button({ type = 'button', variant = 'primary', ...props }: ButtonProps) {
  return (
    <button
      type={type}
      className={`flex h-14 w-full items-center justify-center gap-2 rounded-full px-6 text-body-m-semibold ${VARIANT_CLASS[variant]}`}
      {...props}
    />
  );
}
