import { AppleIcon, GoogleIcon, KakaoIcon } from '@/shared/icons';

import type { AccountProvider, LinkedAccount } from './settings-types';

const PROVIDERS = {
  kakao: {
    name: '카카오 계정',
    badge: 'bg-[#fee500]',
    logo: <KakaoIcon className="size-3.5 text-grey-1000" />,
  },
  apple: {
    name: '애플 계정',
    badge: 'bg-grey-900',
    logo: <AppleIcon className="size-4 text-white" />,
  },
  google: {
    name: '구글 계정',
    badge: 'border border-grey-100 bg-white',
    logo: <GoogleIcon className="size-3.5" />,
  },
} as const satisfies Record<AccountProvider, unknown>;

interface AccountRowProps {
  account: LinkedAccount;
  /** 연결된 계정이면 해제, 아니면 연동 버튼을 눌렀을 때 불립니다. */
  onToggleLink: (account: LinkedAccount) => void;
}

/** 로그인 계정 한 줄입니다. 연결된 계정은 이메일과 해제 버튼을, 아니면 계정 이름과 연동 버튼을 보여 줍니다. */
export function AccountRow({ account, onToggleLink }: AccountRowProps) {
  const provider = PROVIDERS[account.provider];
  const isLinked = account.email !== null;
  const actionLabel = isLinked ? '해제' : '연동';

  return (
    <li className="flex items-center gap-3 p-4">
      <span
        className={`flex size-6 shrink-0 items-center justify-center rounded-full ${provider.badge}`}
      >
        {provider.logo}
      </span>
      <span className="min-w-0 flex-1 truncate text-body-l-semibold text-grey-900">
        {account.email ?? provider.name}
      </span>
      <button
        type="button"
        aria-label={`${provider.name} ${actionLabel}`}
        onClick={() => onToggleLink(account)}
        className={`h-9 shrink-0 rounded-full px-3.5 text-body-s-semibold ${isLinked ? 'bg-grey-100 text-grey-400' : 'bg-grey-900 text-white'}`}
      >
        {actionLabel}
      </button>
    </li>
  );
}
