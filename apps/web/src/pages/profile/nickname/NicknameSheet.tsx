import { useEffect, useRef, useState } from 'react';

import { countCharacters, limitCharacters } from '@/shared/lib/text-length';
import { BottomSheet } from '@/shared/ui/bottom-sheet';
import { Button } from '@/shared/ui/button';
import { TextField } from '@/shared/ui/text-field';
import { useToast, useToastBottomOffset } from '@/shared/ui/toast';

import { canSaveNickname, isNicknameFull, MAX_NICKNAME_LENGTH } from './nickname-rules';

const SAVE_FAILED_MESSAGE = '저장하지 못했어요. 다시 시도해 주세요';
/** 토스트를 시트(높이 307px) 위 28px에 띄웁니다. 시안의 저장 실패 토스트 자리입니다. */
const TOAST_ABOVE_SHEET_OFFSET = 335;

interface NicknameSheetProps {
  isOpen: boolean;
  /** 지금 닉네임. 시트를 열면 입력칸에 들어 있습니다. */
  nickname: string;
  onClose: () => void;
  /** 바꾼 닉네임으로 완료를 누르면 불립니다. 저장에 실패하면 거부하는 Promise를 돌려줍니다. */
  onSubmit: (nickname: string) => Promise<void>;
}

/**
 * 닉네임을 바꾸는 시트입니다.
 *
 * @remarks
 * 열리면 입력칸에 포커스가 가서 키보드가 올라옵니다. 완료 없이 닫으면 입력한 글자를 버리고 다음에 열 때 지금 닉네임으로 돌아옵니다.
 * 저장에 실패하면 시트와 입력한 글자를 그대로 두고 토스트를 띄워, 완료를 다시 눌러 재시도할 수 있습니다.
 */
export function NicknameSheet({ isOpen, nickname, onClose, onSubmit }: NicknameSheetProps) {
  const [value, setValue] = useState(nickname);
  const inputRef = useRef<HTMLInputElement>(null);
  const showToast = useToast();
  const length = countCharacters(value);
  const isFull = isNicknameFull(value);

  useEffect(() => {
    if (isOpen) inputRef.current?.focus({ preventScroll: true });
  }, [isOpen]);

  const close = () => {
    setValue(nickname);
    onClose();
  };

  return (
    <BottomSheet
      isOpen={isOpen}
      onClose={close}
      title="닉네임을 바꿔요"
      description={`빈칸 포함 ${MAX_NICKNAME_LENGTH}자까지 쓸 수 있어요`}
      isAboveKeyboard
    >
      {isOpen ? <ToastAboveSheet /> : null}
      <form
        onSubmit={(event) => {
          event.preventDefault();
          onSubmit(value).catch(() => showToast(SAVE_FAILED_MESSAGE, { hasCheck: false }));
        }}
        className="flex flex-col gap-6 px-4 pt-4"
      >
        <div className="flex flex-col gap-2">
          <TextField
            ref={inputRef}
            aria-label="닉네임"
            placeholder="닉네임을 입력해 주세요"
            value={value}
            onChange={(next) => setValue(limitCharacters(next, MAX_NICKNAME_LENGTH))}
          />
          <p
            className={`text-right text-caption-m-medium ${isFull ? 'text-salmon-600' : 'text-grey-500'}`}
          >
            {length}/{MAX_NICKNAME_LENGTH}
          </p>
        </div>
        <Button type="submit" disabled={!canSaveNickname(value, nickname)}>
          완료
        </Button>
      </form>
    </BottomSheet>
  );
}

/** 시트가 열린 동안만 그려져 토스트를 시트 위로 올립니다. */
function ToastAboveSheet() {
  useToastBottomOffset(TOAST_ABOVE_SHEET_OFFSET);
  return null;
}
