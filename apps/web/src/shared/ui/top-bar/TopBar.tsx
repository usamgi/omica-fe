import type { ReactNode } from 'react';

import { useAppBack } from '@/shared/app-back/use-app-back';
import { ChevronDownIcon, ChevronLeftIcon } from '@/shared/icons';

type TopBarMode = 'light' | 'dark';

interface TopBarAction {
  /** 24px 아이콘. 색은 모드에 맞춰 버튼이 정합니다. */
  icon: ReactNode;
  /** 화면 낭독기가 읽는 버튼 이름 */
  label: string;
  onClick: () => void;
}

interface TopBarProps {
  onBack: () => void;
  title?: string;
  subtitle?: string;
  /** 넘기면 제목 옆에 아래 화살표가 붙고 제목을 누를 수 있습니다. */
  onTitleClick?: () => void;
  /** 제목을 눌러 연 시트가 열려 있으면 `true`로 넘겨 화면 낭독기에 알립니다. 시트를 닫으면 포커스를 제목으로 돌려줍니다. */
  isTitleExpanded?: boolean;
  action?: TopBarAction;
  /**
   * 어두운 화면 위에 놓을 때 `dark`
   * @default 'light'
   */
  mode?: TopBarMode;
}

const MODE_STYLES = {
  light: {
    button: 'bg-white text-grey-1000',
    title: 'text-grey-900',
    subtitle: 'text-grey-500',
    chevron: 'text-grey-900',
  },
  dark: {
    button: 'bg-grey-800 text-white',
    title: 'text-white',
    subtitle: 'text-grey-400',
    chevron: 'text-white',
  },
} as const;

/** 뒤로 가기가 있는 화면 상단 막대입니다. 넘긴 것만 그 자리에 보입니다. 앱의 뒤로 가기를 눌러도 `onBack`이 불립니다. */
export function TopBar({
  onBack,
  title,
  subtitle,
  onTitleClick,
  isTitleExpanded,
  action,
  mode = 'light',
}: TopBarProps) {
  const styles = MODE_STYLES[mode];
  useAppBack(onBack);

  return (
    <header className="relative flex h-14 items-center justify-between px-4 py-2">
      <RoundButton className={styles.button} label="뒤로 가기" onClick={onBack}>
        <ChevronLeftIcon className="size-6" />
      </RoundButton>

      {title ? (
        <div className="absolute left-1/2 flex max-w-[calc(100%-8rem)] -translate-x-1/2 flex-col items-center whitespace-nowrap">
          <h1 className={`max-w-full text-title-nav ${styles.title}`}>
            {onTitleClick ? (
              <button
                type="button"
                aria-expanded={isTitleExpanded}
                onClick={onTitleClick}
                className="flex max-w-full items-center gap-1"
              >
                <span className="truncate">{title}</span>
                <ChevronDownIcon className={`size-4 shrink-0 ${styles.chevron}`} />
              </button>
            ) : (
              <span className="block truncate">{title}</span>
            )}
          </h1>
          {subtitle ? (
            <p className={`max-w-full truncate text-caption-m-medium ${styles.subtitle}`}>
              {subtitle}
            </p>
          ) : null}
        </div>
      ) : null}

      {action ? (
        <RoundButton className={styles.button} label={action.label} onClick={action.onClick}>
          {action.icon}
        </RoundButton>
      ) : null}
    </header>
  );
}

interface RoundButtonProps {
  className: string;
  label: string;
  onClick: () => void;
  children: ReactNode;
}

function RoundButton({ className, label, onClick, children }: RoundButtonProps) {
  return (
    <button
      type="button"
      aria-label={label}
      onClick={onClick}
      className={`flex size-10 shrink-0 items-center justify-center rounded-full backdrop-blur-400 ${className}`}
    >
      {children}
    </button>
  );
}
