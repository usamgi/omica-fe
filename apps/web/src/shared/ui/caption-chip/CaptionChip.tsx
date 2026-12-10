interface CaptionChipProps {
  caption: string;
}

/**
 * 사진 위에 한마디를 보여 줍니다. 글자 길이만큼 늘어납니다.
 *
 * @remarks 한마디는 21자까지라 사진 카드 안에 늘 한 줄로 들어갑니다. 부모 폭을 넘으면 말줄임표로 자릅니다.
 */
export function CaptionChip({ caption }: CaptionChipProps) {
  return (
    <p className="inline-flex h-12 max-w-full items-center rounded-full bg-grey-opacity-300 px-4 backdrop-blur-400">
      <span className="truncate text-body-l-semibold text-white">{caption}</span>
    </p>
  );
}
