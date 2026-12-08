interface CaptionChipProps {
  caption: string;
}

/** 사진 위에 캡션을 보여 줍니다. 글자 길이만큼 늘어나고, 부모 폭을 넘으면 말줄임표로 자릅니다. */
export function CaptionChip({ caption }: CaptionChipProps) {
  return (
    <p className="inline-flex h-11 max-w-full items-center rounded-full bg-grey-900/24 px-4 backdrop-blur-[25px]">
      <span className="truncate text-body-s-medium text-white">{caption}</span>
    </p>
  );
}
