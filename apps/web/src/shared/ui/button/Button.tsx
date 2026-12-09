import type { ComponentProps } from 'react';

type ButtonProps = Omit<ComponentProps<'button'>, 'className'>;

/** 화면 아래에 놓는 주 버튼입니다. 부모 폭을 꽉 채웁니다. */
export function Button({ type = 'button', ...props }: ButtonProps) {
  return (
    <button
      type={type}
      className="flex h-14 w-full items-center justify-center gap-2 rounded-full bg-salmon-600 px-6 text-body-m-semibold text-white"
      {...props}
    />
  );
}
