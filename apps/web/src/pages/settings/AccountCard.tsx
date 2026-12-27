import { useState } from 'react';

import { hasAppleLogin } from '@/pages/login/app-login';
import type { SocialAccount } from '@/services/members/member-types';
import { useLinkSocialAccount } from '@/services/members/use-link-social-account';
import { useSocialAccounts } from '@/services/members/use-social-accounts';
import { useUnlinkSocialAccount } from '@/services/members/use-unlink-social-account';
import { LAST_SOCIAL_ACCOUNT_MESSAGE } from '@/shared/api/error-message';
import {
  isProviderVisible,
  isWebSocialProvider,
  SOCIAL_PROVIDER_NAMES,
  type SocialProvider,
} from '@/shared/auth/social-provider';
import { Dialog } from '@/shared/ui/dialog';
import { ListCard } from '@/shared/ui/list-card';
import { QueryFallback } from '@/shared/ui/query-fallback';
import { useToast } from '@/shared/ui/toast';

import { AccountRow } from './AccountRow';
import type { LinkedAccount } from './settings-types';
import { useLinkAppleAccount } from './use-link-apple-account';

/** 시안의 계정 줄 순서. 애플은 로그인 화면처럼 iOS 앱에서만 보여 줍니다. */
const ACCOUNT_PROVIDERS: SocialProvider[] = ['kakao', 'apple', 'google'];

/** 연결된 계정을 계정 줄로 바꿉니다. Apple 로그인이 없는 이전 iOS 앱은 애플을 연동할 수 없어, 이미 연결된 애플 줄만 보여 줍니다. */
function toLinkedAccounts(
  accounts: SocialAccount[],
  providers: SocialProvider[],
  canLinkApple: boolean,
): LinkedAccount[] {
  return providers.flatMap((provider) => {
    const linked = accounts.find((account) => account.provider === provider);
    if (!linked && provider === 'apple' && !canLinkApple) return [];
    return [{ provider, isLinked: Boolean(linked), email: linked?.email ?? null }];
  });
}

/**
 * @description 설정의 계정 블럭. 연결된 소셜 계정을 서버에서 읽고, 연동과 해제를 합니다.
 *
 * @remarks
 * 연동을 누르면 소셜 로그인으로 넘어갔다가 `/oauth/callback`을 거쳐 설정으로 돌아옵니다. 해제는 확인 팝업을 거치고, 마지막 남은 계정이면 팝업 없이 해제할 수 없다고 알립니다.
 * 애플 줄은 로그인 화면의 Apple 버튼처럼 iOS 앱에서만 보입니다. 애플 연동은 소셜 로그인 페이지로 넘어가지 않고 앱의 Apple 로그인으로 합니다.
 */
export function AccountCard() {
  const showToast = useToast();
  const { data, error, refetch } = useSocialAccounts();
  const link = useLinkSocialAccount();
  const unlink = useUnlinkSocialAccount();
  const linkApple = useLinkAppleAccount();
  const [unlinkTarget, setUnlinkTarget] = useState<SocialProvider | null>(null);
  // 닫히는 동안에도 글이 남도록 팝업 열림과 대상을 따로 둔다
  const [isUnlinkDialogOpen, setIsUnlinkDialogOpen] = useState(false);
  const [providers] = useState(() =>
    ACCOUNT_PROVIDERS.filter((provider) => isProviderVisible(provider, navigator.userAgent)),
  );
  const [canLinkApple] = useState(() => hasAppleLogin(navigator.userAgent));
  const accounts = data ? toLinkedAccounts(data, providers, canLinkApple) : null;
  const linkedCount = accounts?.filter(({ isLinked }) => isLinked).length ?? 0;

  const toggleLink = ({ provider, isLinked }: LinkedAccount) => {
    if (!isLinked) {
      if (!isWebSocialProvider(provider)) linkApple();
      else if (!link.isPending) link.mutate(provider);
    } else if (linkedCount <= 1) {
      showToast(LAST_SOCIAL_ACCOUNT_MESSAGE, { hasCheck: false });
    } else {
      setUnlinkTarget(provider);
      setIsUnlinkDialogOpen(true);
    }
  };

  const confirmUnlink = () => {
    setIsUnlinkDialogOpen(false);
    if (!unlinkTarget) return;
    const name = SOCIAL_PROVIDER_NAMES[unlinkTarget];
    unlink.mutate(unlinkTarget, { onSuccess: () => showToast(`${name} 계정 연결을 해제했어요`) });
  };

  return (
    <>
      <ListCard title="계정">
        {accounts?.map((account) => (
          <AccountRow key={account.provider} account={account} onToggleLink={toggleLink} />
        ))}
        {!accounts && error ? (
          <li>
            <QueryFallback subject="계정" isPending={false} error={error} onRetry={refetch} />
          </li>
        ) : null}
      </ListCard>
      <Dialog
        isOpen={isUnlinkDialogOpen}
        onClose={() => setIsUnlinkDialogOpen(false)}
        title={`${unlinkTarget ? `${SOCIAL_PROVIDER_NAMES[unlinkTarget]} 계정` : '계정'} 연결을 해제할까요?`}
        description="해제하면 이 계정으로 로그인할 수 없어요"
        cancelLabel="취소"
        confirmLabel="해제"
        onConfirm={confirmUnlink}
      />
    </>
  );
}
