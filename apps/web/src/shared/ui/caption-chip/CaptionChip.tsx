/** 화면마다 다른 칩 높이입니다. 촬영 공유 화면의 썸네일은 사진이 작아 낮은 칩을 씁니다. */
const CAPTION_CHIP_HEIGHTS = {
  default: 'h-12',
  small: 'h-10.5',
} as const;

interface CaptionChipProps {
  caption: string;
  /**
   * @description 칩 높이. `small`은 촬영 공유 화면의 썸네일에 씁니다.
   * @default 'default'
   */
  size?: keyof typeof CAPTION_CHIP_HEIGHTS;
}

/**
 * 사진 위에 한마디를 보여 줍니다. 글자 길이만큼 늘어납니다.
 *
 * @remarks 한마디는 21자까지라 사진 카드 안에 늘 한 줄로 들어갑니다. 부모 폭을 넘으면 말줄임표로 자릅니다.
 */
export function CaptionChip({ caption, size = 'default' }: CaptionChipProps) {
  return (
    <p
      className={`inline-flex ${CAPTION_CHIP_HEIGHTS[size]} max-w-full items-center rounded-full bg-grey-opacity-300 px-4 backdrop-blur-400`}
    >
      <span className="truncate text-body-l-semibold text-white">{caption}</span>
    </p>
  );
}
