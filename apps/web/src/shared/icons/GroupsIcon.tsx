import type { IconProps } from './types';

export default function GroupsIcon({ className = 'size-6', title }: IconProps) {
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
        d="M15 8.5C15 10.157 13.657 11.5 12 11.5C10.343 11.5 9 10.157 9 8.5C9 6.843 10.343 5.5 12 5.5C13.657 5.5 15 6.843 15 8.5Z"
      />
      <path
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
        stroke="currentColor"
        d="M6.5 19C6.5 16 9 14 12 14C15 14 17.5 16 17.5 19"
      />
      <path
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
        stroke="currentColor"
        d="M7.5 10.5C7.5 11.605 6.605 12.5 5.5 12.5C4.395 12.5 3.5 11.605 3.5 10.5C3.5 9.395 4.395 8.5 5.5 8.5C6.605 8.5 7.5 9.395 7.5 10.5Z"
      />
      <path
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
        stroke="currentColor"
        d="M20.5 10.5C20.5 11.605 19.605 12.5 18.5 12.5C17.395 12.5 16.5 11.605 16.5 10.5C16.5 9.395 17.395 8.5 18.5 8.5C19.605 8.5 20.5 9.395 20.5 10.5Z"
      />
      <path
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
        stroke="currentColor"
        d="M2.5 18C2.5 16 3.8 14.7 5.5 14.4M21.5 18C21.5 16 20.2 14.7 18.5 14.4"
      />
    </svg>
  );
}
