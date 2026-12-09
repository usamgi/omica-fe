import { ChevronLeftIcon } from '@/shared/icons';

import { shootPromptSuffix } from './camera-title';

interface CameraHeaderProps {
  /** 오늘의 단어 */
  word: string;
  onBack: () => void;
}

/**
 * @description 촬영 화면 위쪽의 뒤로 가기와 "{단어}을/를 찍어보세요" 제목
 *
 * @remarks
 * 공통 `TopBar`의 `dark` 모드와 모양이 같지만, 제목의 단어와 나머지 색이 달라 따로 둡니다.
 * @internal
 * @name CameraHeader
 */
export function CameraHeader({ word, onBack }: CameraHeaderProps) {
  return (
    <header className="relative flex h-14 items-center px-4 py-2">
      <button
        type="button"
        aria-label="뒤로 가기"
        onClick={onBack}
        className="flex size-10 shrink-0 cursor-pointer items-center justify-center rounded-full bg-grey-800 text-white backdrop-blur-400"
      >
        <ChevronLeftIcon className="size-6" />
      </button>
      <h1 className="absolute left-1/2 -translate-x-1/2 text-title-nav whitespace-nowrap text-text-secondary">
        <span className="font-semibold text-white">{word}</span>
        {shootPromptSuffix(word)}
      </h1>
    </header>
  );
}
