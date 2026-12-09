import type { IconProps } from '@/shared/icons/types';

/** 오미카 로고의 클로버 모양입니다. 아이콘과 가려진 사진의 마스크가 같이 씁니다. */
export const CLOVER_PATH =
  'M25.8 18.282C27.225 19.684 28.111 21.634 28.111 23.791C28.111 28.06 24.651 31.521 20.382 31.521C17.995 31.521 15.862 30.439 14.444 28.739V18.282H25.8ZM13.245 28.613C11.884 30.324 9.786 31.421 7.43 31.421C3.326 31.421 0 28.095 0 23.991C0 21.696 1.042 19.645 2.678 18.282H13.245V28.613ZM8.722 6.501C10.472 6.501 12.063 7.183 13.245 8.294V17.082H3.44C2.607 15.976 2.112 14.602 2.112 13.111C2.112 9.461 5.071 6.501 8.722 6.501ZM20.598 4C24.955 4 28.487 7.533 28.487 11.891C28.487 13.88 27.748 15.695 26.533 17.082H14.444V6.952C15.891 5.153 18.109 4 20.598 4Z';

/** 클로버 모양의 viewBox입니다. 마스크와 아이콘이 같이 씁니다. */
export const CLOVER_VIEW_BOX = '0 4 28.487 27.521';

export function CloverIcon({ className, title }: IconProps) {
  return (
    <svg
      className={className}
      viewBox={CLOVER_VIEW_BOX}
      fill="currentColor"
      role={title ? 'img' : undefined}
      aria-hidden={title ? undefined : true}
    >
      {title ? <title>{title}</title> : null}
      <path d={CLOVER_PATH} />
    </svg>
  );
}
