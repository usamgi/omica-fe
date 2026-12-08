interface ScrimProps {
  isOpen: boolean;
  /** 막을 누르면 불립니다. 보통 팝업이나 시트를 닫습니다. */
  onClick?: () => void;
  /**
   * QR 팝업처럼 뒤 화면을 더 어둡게 가릴 때 `true`
   * @default false
   */
  isStrong?: boolean;
}

/** 팝업과 시트 뒤에 화면 전체를 덮는 어두운 막입니다. 팝업과 시트는 이 막보다 위에 둡니다. */
export function Scrim({ isOpen, onClick, isStrong = false }: ScrimProps) {
  return (
    <div
      aria-hidden
      onClick={onClick}
      className={`fixed inset-0 z-40 transition-opacity duration-250 ${isStrong ? 'bg-grey-opacity-500' : 'bg-grey-opacity-400'} ${isOpen ? 'opacity-100' : 'pointer-events-none opacity-0'}`}
    />
  );
}
