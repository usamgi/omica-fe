interface AvatarProps {
  /** 사진이 없을 때 첫 글자를 꺼낼 이름 */
  name: string;
  /** 프로필 사진 주소. 비었거나 없으면 이름의 첫 글자를 보입니다. */
  src?: string | null;
  /** 크기와 첫 글자의 글자 크기. 예: `size-8 text-body-s-semibold` */
  className: string;
}

/**
 * @description 둥근 프로필 사진. 사진이 없으면 이름의 첫 글자를 보입니다.
 *
 * @remarks
 * 장식이라 스크린 리더에는 읽히지 않습니다. 이름은 옆에 글자로 함께 보여 주세요.
 * @public
 * @name Avatar
 */
export function Avatar({ name, src, className }: AvatarProps) {
  if (src) {
    return <img src={src} alt="" className={`shrink-0 rounded-full object-cover ${className}`} />;
  }

  return (
    <span
      aria-hidden
      className={`flex shrink-0 items-center justify-center rounded-full bg-red-100 text-salmon-600 ${className}`}
    >
      {Array.from(name)[0]}
    </span>
  );
}
