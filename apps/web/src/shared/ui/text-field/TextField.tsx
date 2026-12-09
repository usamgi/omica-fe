import type { ComponentProps } from 'react';

import { ClearIcon } from '@/shared/icons';

type TextFieldProps = Omit<ComponentProps<'input'>, 'className' | 'value' | 'onChange'> & {
  value: string;
  onChange: (value: string) => void;
};

/**
 * 둥근 한 줄 입력칸입니다. 글자가 있으면 오른쪽에 지우기 버튼이 보입니다.
 *
 * @remarks
 * 지우기 버튼을 눌러도 입력칸의 포커스가 빠지지 않아 키보드가 내려가지 않습니다.
 */
export function TextField({ value, onChange, ...props }: TextFieldProps) {
  return (
    <div className="flex h-14 w-full items-center gap-2 rounded-full border border-grey-100 bg-white pr-4 pl-5">
      <input
        {...props}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="min-w-0 flex-1 bg-transparent text-body-m-semibold text-grey-1000 outline-none placeholder:text-grey-400"
      />
      {value ? (
        <button
          type="button"
          aria-label="입력 지우기"
          onPointerDown={(event) => event.preventDefault()}
          onClick={() => onChange('')}
          className="shrink-0"
        >
          <ClearIcon />
        </button>
      ) : null}
    </div>
  );
}
