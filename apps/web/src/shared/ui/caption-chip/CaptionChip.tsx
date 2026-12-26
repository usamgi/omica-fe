/** 화면마다 다른 칩 높이와 글자 크기입니다. 촬영 공유 화면의 썸네일은 사진이 작아 작은 칩을 씁니다. */
const CAPTION_CHIP_SIZES = {
  default: { chip: 'h-12', text: 'text-body-l-semibold' },
  small: { chip: 'h-10.5', text: 'text-caption-m-semibold' },
} as const;

interface CaptionChipProps {
  caption: string;
  /**
   * @description 칩 크기. `small`은 촬영 공유 화면의 썸네일에 씁니다.
   * @default 'default'
   */
  size?: keyof typeof CAPTION_CHIP_SIZES;
}

/**
 * 사진 위에 한마디를 보여 줍니다. 글자 길이만큼 늘어납니다.
 *
 * @remarks 한마디는 21자까지라 사진 카드 안에 늘 한 줄로 들어갑니다. 부모 폭을 넘으면 말줄임표로 자릅니다.
 */
export function CaptionChip({ caption, size = 'default' }: CaptionChipProps) {
  const { chip, text } = CAPTION_CHIP_SIZES[size];

  return (
    <p
      className={`inline-flex ${chip} max-w-full items-center rounded-full bg-grey-opacity-300 px-4 backdrop-blur-400`}
    >
      <span className={`truncate ${text} text-white`}>{caption}</span>
    </p>
  );
}
