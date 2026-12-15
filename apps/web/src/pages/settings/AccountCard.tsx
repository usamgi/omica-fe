import { useState } from 'react';

import { isIosApp } from '@/pages/login/is-ios-app';
import type { SocialAccountResponse } from '@/services/members/member-types';
import { useLinkSocialAccount } from '@/services/members/use-link-social-account';
import { useSocialAccounts } from '@/services/members/use-social-accounts';
import { useUnlinkSocialAccount } from '@/services/members/use-unlink-social-account';
import { Dialog } from '@/shared/ui/dialog';
import { ListCard } from '@/shared/ui/list-card';
import { useToast } from '@/shared/ui/toast';

import { AccountRow } from './AccountRow';
import { ACCOUNT_NAMES, type AccountProvider, type LinkedAccount } from './settings-types';

/** 시안의 계정 줄 순서. 애플은 로그인 화면처럼 iOS 앱에서만 보여 줍니다. */
const ACCOUNT_PROVIDERS: AccountProvider[] = ['kakao', 'apple', 'google'];
/** 애플 로그인은 서버에 아직 없어서 띄우는 안내입니다. */
const NOT_READY_MESSAGE = '아직 준비 중이에요';
const LAST_ACCOUNT_MESSAGE = '마지막 남은 로그인 계정은 해제할 수 없어요';

/** 서버의 연결된 계정을 계정 줄로 바꿉니다. 서버는 공급자 이름을 대문자로 줍니다. */
function toLinkedAccounts(
  accounts: SocialAccountResponse[],
  providers: AccountProvider[],
): LinkedAccount[] {
  return providers.map((provider) => {
    const linked = accounts.find((account) => account.provider.toLowerCase() === provider);
    return { provider, isLinked: Boolean(linked), email: linked?.email ?? null };
  });
}

/**
 * @description 설정의 계정 블럭. 연결된 소셜 계정을 서버에서 읽고, 연동과 해제를 합니다.
 *
 * @remarks
 * 연동을 누르면 소셜 로그인으로 넘어갔다가 `/oauth/callback`을 거쳐 설정으로 돌아옵니다. 해제는 확인 팝업을 거치고, 마지막 남은 계정이면 팝업 없이 해제할 수 없다고 알립니다.
 * 애플 줄은 로그인 화면의 Apple 버튼처럼 iOS 앱에서만 보입니다. 서버에 아직 없어 연동을 누르면 준비 중 안내를 띄웁니다.
 */
export function AccountCard() {
  const showToast = useToast();
  const { data, error, refetch } = useSocialAccounts();
  const link = useLinkSocialAccount();
  const unlink = useUnlinkSocialAccount();
  const [unlinkTarget, setUnlinkTarget] = useState<AccountProvider | null>(null);
  // 닫히는 동안에도 글이 남도록 팝업 열림과 대상을 따로 둔다
  const [isUnlinkDialogOpen, setIsUnlinkDialogOpen] = useState(false);
  const [providers] = useState(() =>
    isIosApp(navigator.userAgent)
      ? ACCOUNT_PROVIDERS
      : ACCOUNT_PROVIDERS.filter((provider) => provider !== 'apple'),
  );
  const accounts = data ? toLinkedAccounts(data, providers) : null;
  const linkedCount = accounts?.filter(({ isLinked }) => isLinked).length ?? 0;

  const toggleLink = ({ provider, isLinked }: LinkedAccount) => {
    if (provider === 'apple') {
      showToast(NOT_READY_MESSAGE, { hasCheck: false });
    } else if (!isLinked) {
      if (!link.isPending) link.mutate(provider);
    } else if (linkedCount <= 1) {
      showToast(LAST_ACCOUNT_MESSAGE, { hasCheck: false });
    } else {
      setUnlinkTarget(provider);
      setIsUnlinkDialogOpen(true);
    }
  };

  const confirmUnlink = () => {
    setIsUnlinkDialogOpen(false);
    if (!unlinkTarget) return;
    const name = ACCOUNT_NAMES[unlinkTarget];
    unlink.mutate(unlinkTarget, { onSuccess: () => showToast(`${name} 연결을 해제했어요`) });
  };

  return (
    <>
      <ListCard title="계정">
        {accounts?.map((account) => (
          <AccountRow key={account.provider} account={account} onToggleLink={toggleLink} />
        ))}
        {!accounts && error ? (
          <li className="flex items-center gap-3 p-4">
            <p className="flex-1 text-body-s-medium text-grey-500">계정을 불러오지 못했어요</p>
            <button
              type="button"
              onClick={() => void refetch()}
              className="h-9 shrink-0 rounded-full bg-grey-100 px-3.5 text-body-s-semibold text-grey-900"
            >
              다시 시도
            </button>
          </li>
        ) : null}
      </ListCard>
      <Dialog
        isOpen={isUnlinkDialogOpen}
        onClose={() => setIsUnlinkDialogOpen(false)}
        title={`${unlinkTarget ? ACCOUNT_NAMES[unlinkTarget] : '계정'} 연결을 해제할까요?`}
        description="해제하면 이 계정으로 로그인할 수 없어요"
        cancelLabel="취소"
        confirmLabel="해제"
        onConfirm={confirmUnlink}
      />
    </>
  );
}
