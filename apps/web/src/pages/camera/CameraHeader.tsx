import { useAppBack } from '@/shared/app-back/use-app-back';
import { ChevronLeftIcon } from '@/shared/icons';

import { shootPromptSuffix } from './camera-title';

interface CameraHeaderProps {
  /** 오늘의 단어. 읽는 중이거나 없으면 `null`이고 제목 자리를 비워 둡니다. */
  word: string | null;
  /**
   * @description 찍은 사진 위에 겹치는 프리뷰이면 `true`. 제목 전체를 같은 굵기의 흰색으로 그립니다.
   * @default false
   */
  isOverPhoto?: boolean;
  onBack: () => void;
}

/**
 * @description 촬영 화면 위쪽의 뒤로 가기와 "{단어}을/를 찍어보세요" 제목
 *
 * @remarks
 * 공통 `TopBar`의 `dark` 모드와 모양이 같지만, 제목의 단어와 나머지 색이 달라 따로 둡니다. 프리뷰의 사진과 어둡게 깔기보다 위에 그려집니다.
 * @internal
 * @name CameraHeader
 */
export function CameraHeader({ word, isOverPhoto = false, onBack }: CameraHeaderProps) {
  useAppBack(onBack);

  return (
    <header className="relative z-2 flex h-14 items-center px-4 py-2">
      <button
        type="button"
        aria-label="뒤로 가기"
        onClick={onBack}
        className="flex size-10 shrink-0 cursor-pointer items-center justify-center rounded-full bg-grey-800 text-white backdrop-blur-400"
      >
        <ChevronLeftIcon className="size-6" />
      </button>
      {word ? (
        <h1
          className={`absolute left-1/2 -translate-x-1/2 text-title-nav whitespace-nowrap ${isOverPhoto ? 'text-white' : 'text-text-secondary'}`}
        >
          <span className={isOverPhoto ? undefined : 'font-semibold text-white'}>{word}</span>
          {shootPromptSuffix(word)}
        </h1>
      ) : null}
    </header>
  );
}
