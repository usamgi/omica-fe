import { GROUP_EMOJIS } from './group-emojis';

interface EmojiGridProps {
  selected: string | null;
  onSelect: (emoji: string) => void;
}

/** 한 줄에 다섯 개씩 놓인 이모지 버튼. 고른 이모지는 코랄 테두리로 표시합니다. */
export function EmojiGrid({ selected, onSelect }: EmojiGridProps) {
  return (
    <div
      role="group"
      aria-label="대표 이모지"
      className="grid grid-cols-[repeat(5,auto)] justify-center-safe gap-4"
    >
      {GROUP_EMOJIS.map((emoji) => {
        const isSelected = emoji === selected;

        return (
          <button
            key={emoji}
            type="button"
            aria-pressed={isSelected}
            onClick={() => onSelect(emoji)}
            className={`flex size-15 items-center justify-center rounded-full border-2 text-display-word tracking-normal ${isSelected ? 'border-salmon-600 bg-salmon-200' : 'border-white-opacity-800 bg-white-opacity-200'}`}
          >
            {/* 이모지 글꼴이 Pretendard 기준선에 얹혀 1px쯤 위로 뜨는 것을 내려 원 가운데에 맞춘다 */}
            <span className="translate-y-px">{emoji}</span>
          </button>
        );
      })}
    </div>
  );
}
