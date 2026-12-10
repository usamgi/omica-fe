import type { FormEvent } from 'react';

import { CheckIcon } from '@/shared/icons';
import { limitCharacters } from '@/shared/lib/text-length';

/** 한마디 글자 수 상한입니다. 명세 B-2대로 한글, 영문, 숫자, 이모지를 가리지 않고 빈칸을 포함해 21자입니다. */
export const MAX_CAPTION_LENGTH = 21;

interface CaptionInputProps {
  /** 지금 한마디. 호출부가 소유합니다. */
  value: string;
  /** 글자가 바뀔 때마다 21자까지 자른 한마디로 불립니다. */
  onChange: (caption: string) => void;
  /** 체크 버튼이나 키보드의 완료를 누르면 앞뒤 공백을 지운 한마디로 불립니다. 비어 있어도 불립니다. */
  onDone: (caption: string) => void;
}

/**
 * @description 찍은 사진 위에 겹쳐 두는 한 줄 한마디 입력과 체크 버튼
 *
 * @remarks
 * 상태를 내부에 두지 않는 제어 컴포넌트입니다. 찍으면 키보드가 저절로 올라와야 해서(명세 B-1) 처음 그려질 때 입력에 포커스를 줍니다. 비어 있으면 체크 버튼이 흐리지만 눌립니다.
 * @internal
 * @name CaptionInput
 */
export function CaptionInput({ value, onChange, onDone }: CaptionInputProps) {
  const isEmpty = value.length === 0;

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const input = event.currentTarget.elements.namedItem('caption');
    if (input instanceof HTMLInputElement) input.blur();

    onDone(value.trim());
  }

  return (
    <form
      onSubmit={handleSubmit}
      className={`flex max-w-full items-center rounded-full bg-grey-opacity-300 py-2 pr-2 pl-6 backdrop-blur-400 ${isEmpty ? 'gap-2.5' : 'gap-2'}`}
    >
      <input
        name="caption"
        type="text"
        value={value}
        onChange={(event) => onChange(limitCharacters(event.target.value, MAX_CAPTION_LENGTH))}
        placeholder="텍스트를 입력하세요.."
        aria-label="한마디"
        enterKeyHint="done"
        autoComplete="off"
        autoFocus
        className="field-sizing-content min-w-0 bg-transparent text-body-l-semibold text-white outline-none placeholder:text-white/50"
      />
      <button
        type="submit"
        aria-label="한마디 완료"
        className={`flex size-9 shrink-0 cursor-pointer items-center justify-center rounded-full ${isEmpty ? 'bg-grey-100 text-grey-400' : 'bg-white text-grey-900'}`}
      >
        <CheckIcon className="size-[21.6px]" />
      </button>
    </form>
  );
}
