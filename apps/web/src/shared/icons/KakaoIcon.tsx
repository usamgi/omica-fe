import type { IconProps } from './types';

/** 카카오 말풍선 로고입니다. 색은 `text-*`로 정합니다. */
export default function KakaoIcon({ className = 'size-5 text-grey-900', title }: IconProps) {
  return (
    <svg
      className={className}
      viewBox="0 0 20 20"
      fill="none"
      role={title ? 'img' : undefined}
      aria-hidden={title ? undefined : true}
    >
      {title ? <title>{title}</title> : null}
      <path
        fill="currentColor"
        fillRule="evenodd"
        clipRule="evenodd"
        d="M10.0001 0.66667C4.47688 0.66667 0 4.12553 0 8.39146C0 11.0445 1.73157 13.3834 4.36838 14.7745L3.25893 18.8273C3.16091 19.1854 3.57047 19.4708 3.88498 19.2633L8.74819 16.0536C9.1586 16.0932 9.57568 16.1163 10.0001 16.1163C15.5228 16.1163 20 12.6576 20 8.39146C20 4.12553 15.5228 0.66667 10.0001 0.66667"
      />
    </svg>
  );
}
