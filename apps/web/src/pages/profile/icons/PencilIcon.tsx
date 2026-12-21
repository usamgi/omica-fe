interface IconProps {
  className?: string;
}

/** 프로필의 닉네임 수정 버튼에 쓰는 연필입니다. 시안의 `ic/edit`라 공통 `EditIcon`과 모양이 다릅니다. */
export function PencilIcon({ className = 'size-6' }: IconProps) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" aria-hidden>
      <g stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <path d="M5 19.1817H8.1L18.6 8.68168C19.0045 8.27722 19.2317 7.72866 19.2317 7.15668C19.2317 6.58469 19.0045 6.03613 18.6 5.63168C18.1955 5.22722 17.647 5 17.075 5C16.503 5 15.9545 5.22722 15.55 5.63168L5 16.1317L5 19.1817Z" />
        <path d="M14 8L16.95 10.95" />
      </g>
    </svg>
  );
}
