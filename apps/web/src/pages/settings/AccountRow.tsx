import { SOCIAL_PROVIDER_NAMES, type SocialProvider } from '@/shared/auth/social-provider';
import { AppleIcon, GoogleIcon, KakaoIcon } from '@/shared/icons';

import type { LinkedAccount } from './settings-types';

const PROVIDERS = {
  kakao: {
    badge: 'bg-kakao',
    logo: <KakaoIcon className="size-3.5 text-grey-1000" />,
  },
  apple: {
    badge: 'bg-grey-900',
    logo: <AppleIcon className="size-4 text-white" />,
  },
  google: {
    badge: 'border border-grey-100 bg-white',
    logo: <GoogleIcon className="size-3.5" />,
  },
} as const satisfies Record<SocialProvider, unknown>;

interface AccountRowProps {
  account: LinkedAccount;
  /** 연결된 계정이면 해제, 아니면 연동 버튼을 눌렀을 때 불립니다. */
  onToggleLink: (account: LinkedAccount) => void;
}

/** 로그인 계정 한 줄입니다. 연결된 계정은 이메일(없으면 계정 이름)과 해제 버튼을, 아니면 계정 이름과 연동 버튼을 보여 줍니다. */
export function AccountRow({ account, onToggleLink }: AccountRowProps) {
  const provider = PROVIDERS[account.provider];
  const name = `${SOCIAL_PROVIDER_NAMES[account.provider]} 계정`;
  const { isLinked } = account;
  const actionLabel = isLinked ? '해제' : '연동';

  return (
    <li className="flex items-center gap-3 p-4">
      <span
        className={`flex size-6 shrink-0 items-center justify-center rounded-full ${provider.badge}`}
      >
        {provider.logo}
      </span>
      <span className="min-w-0 flex-1 truncate text-body-l-semibold text-grey-900">
        {account.email ?? name}
      </span>
      <button
        type="button"
        aria-label={`${name} ${actionLabel}`}
        onClick={() => onToggleLink(account)}
        className={`h-9 shrink-0 rounded-full px-3.5 text-body-s-semibold ${isLinked ? 'bg-grey-100 text-grey-400' : 'bg-grey-900 text-white'}`}
      >
        {actionLabel}
      </button>
    </li>
  );
}
