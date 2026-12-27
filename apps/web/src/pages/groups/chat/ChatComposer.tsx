import { useLayoutEffect, useRef, useState } from 'react';

import { ChevronUpIcon } from '@/shared/icons';
import { MAX_CHAT_MESSAGE_LENGTH } from '@/shared/lib/input-limits';
import { limitCharacters } from '@/shared/lib/text-length';

/** 입력창이 늘어나는 최대 높이(px). 한 줄 20px씩 네 줄까지이고, 그 뒤로는 안에서 스크롤합니다. */
const MAX_TEXT_HEIGHT = 80;

interface ChatComposerProps {
  /** 앞뒤 공백을 지운 글로 불립니다. 보내지 못하면 `onFail`을 불러 글을 입력창에 되돌립니다. */
  onSend: (text: string, onFail: () => void) => void;
}

/** 대화 아래의 입력창. 비어 있으면 보내기가 꺼집니다. */
export function ChatComposer({ onSend }: ChatComposerProps) {
  const [draft, setDraft] = useState('');
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const text = draft.trim();

  useLayoutEffect(() => {
    const textarea = textareaRef.current;
    if (!textarea) return;
    textarea.style.height = 'auto';
    textarea.style.height = `${Math.min(textarea.scrollHeight, MAX_TEXT_HEIGHT)}px`;
  }, [draft]);

  const send = () => {
    // 기다리는 동안 새로 쓰기 시작한 글은 덮지 않는다
    onSend(text, () => setDraft((current) => current || text));
    setDraft('');
  };

  return (
    <div className="flex items-end gap-2 px-4 pt-2.25 pb-2">
      <label className="flex min-h-11 min-w-0 flex-1 items-center rounded-[1.375rem] bg-grey-50 px-4 py-3">
        <textarea
          ref={textareaRef}
          value={draft}
          rows={1}
          aria-label="메시지"
          placeholder="메시지 보내기"
          onChange={(event) =>
            setDraft(limitCharacters(event.target.value, MAX_CHAT_MESSAGE_LENGTH))
          }
          className="block w-full resize-none [scrollbar-width:none] bg-transparent text-body-m-medium text-grey-900 outline-none placeholder:text-grey-400"
        />
      </label>
      <button
        type="button"
        aria-label="보내기"
        disabled={!text}
        // 누르는 동안 입력이 포커스를 잃어 키보드가 내려가지 않게 한다
        onPointerDown={(event) => event.preventDefault()}
        onClick={send}
        className="flex size-11 shrink-0 items-center justify-center rounded-full bg-salmon-600 text-white disabled:bg-grey-100 disabled:text-grey-400"
      >
        <ChevronUpIcon className="size-6" />
      </button>
    </div>
  );
}
