import { OMICA_WORDMARK_PATH } from './omica-wordmark-path';
import type { IconProps } from './types';

/** 'Omica' 글자만 있는 로고. 색은 `className`의 fill로 정합니다. */
export default function OmicaWordmarkIcon({ className, title }: IconProps) {
  return (
    <svg
      className={className}
      viewBox="37 5.7 77 19.7"
      role={title ? 'img' : undefined}
      aria-hidden={title ? undefined : true}
    >
      {title ? <title>{title}</title> : null}
      <path d={OMICA_WORDMARK_PATH} />
    </svg>
  );
}
