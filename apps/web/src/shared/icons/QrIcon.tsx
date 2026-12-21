import type { IconProps } from './types';

export default function QrIcon({ className = 'size-6', title }: IconProps) {
  return (
    <svg
      className={className}
      fill="none"
      viewBox="0 0 24 24"
      role={title ? 'img' : undefined}
      aria-hidden={title ? undefined : true}
    >
      {title ? <title>{title}</title> : null}
      <path
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
        stroke="currentColor"
        d="M5.5 4H8.5C9.328 4 10 4.672 10 5.5V8.5C10 9.328 9.328 10 8.5 10H5.5C4.672 10 4 9.328 4 8.5V5.5C4 4.672 4.672 4 5.5 4Z"
      />
      <path
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
        stroke="currentColor"
        d="M15.5 4H18.5C19.328 4 20 4.672 20 5.5V8.5C20 9.328 19.328 10 18.5 10H15.5C14.672 10 14 9.328 14 8.5V5.5C14 4.672 14.672 4 15.5 4Z"
      />
      <path
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
        stroke="currentColor"
        d="M5.5 14H8.5C9.328 14 10 14.672 10 15.5V18.5C10 19.328 9.328 20 8.5 20H5.5C4.672 20 4 19.328 4 18.5V15.5C4 14.672 4.672 14 5.5 14Z"
      />
      <path
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
        stroke="currentColor"
        d="M14 19.5V20M20 14V14.5M14 14H16.5V16.5H14V14ZM17.5 17.5H20V20H17.5V17.5Z"
      />
    </svg>
  );
}
