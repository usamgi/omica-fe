import type { IconProps } from './types';

/** 휴지통 아이콘입니다. 28px 시안 기준이고, 색은 글자색(`currentColor`)을 따릅니다. */
export default function TrashIcon({ className = 'size-7', title }: IconProps) {
  return (
    <svg
      className={className}
      fill="none"
      viewBox="0 0 28 28"
      role={title ? 'img' : undefined}
      aria-hidden={title ? undefined : true}
    >
      {title ? <title>{title}</title> : null}
      <path
        stroke="currentColor"
        strokeWidth="2.33333"
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M3.5 7H24.5M22.1667 7V23.3333C22.1667 23.9522 21.9208 24.5457 21.4832 24.9832C21.0457 25.4208 20.4522 25.6667 19.8333 25.6667H8.16667C7.54783 25.6667 6.95434 25.4208 6.51675 24.9832C6.07917 24.5457 5.83333 23.9522 5.83333 23.3333V7M9.33333 7V4.66667C9.33333 4.04783 9.57917 3.45434 10.0168 3.01675C10.4543 2.57917 11.0478 2.33333 11.6667 2.33333H16.3333C16.9522 2.33333 17.5457 2.57917 17.9832 3.01675C18.4208 3.45434 18.6667 4.04783 18.6667 4.66667V7M11.6667 12.8333V19.8333M16.3333 12.8333V19.8333"
      />
    </svg>
  );
}
