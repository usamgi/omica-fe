import { useCallback, useState } from 'react';
import { useNavigate } from 'react-router';

import { KakaoIcon, QrIcon } from '@/shared/icons';
import { BottomCta } from '@/shared/ui/bottom-cta';
import { Button } from '@/shared/ui/button';
import { GroupProfile } from '@/shared/ui/group-profile';
import { PageTitle } from '@/shared/ui/page-title';
import { useToast } from '@/shared/ui/toast';
import { TopBar } from '@/shared/ui/top-bar';

import { useGroupCreateStore } from './group-create-store';
import { buildInviteMessage, formatCreatedDate, INVITE_MOCK } from './invite';
import { InviteLinkField } from './InviteLinkField';
import { QrModal } from './QrModal';

/** 카카오 공유(앱 키 필요)와 그룹 홈이 아직 없어서 띄우는 안내입니다. */
const NOT_READY_MESSAGE = '아직 준비 중이에요';

/**
 * @description 그룹 만들기의 마지막 화면. 만든 그룹을 보여 주고 친구를 초대합니다.
 *
 * @remarks 그룹 만들기 API가 없어서 초대 코드, 링크, QR은 목 데이터이고 개설일은 이 화면을 연 날입니다.
 * @name GroupInvitePage
 */
export function GroupInvitePage() {
  const navigate = useNavigate();
  const showToast = useToast();
  const name = useGroupCreateStore((state) => state.name);
  const emoji = useGroupCreateStore((state) => state.emoji) ?? '';
  const nickname = useGroupCreateStore((state) => state.nickname);
  const [createdDate] = useState(() => formatCreatedDate(new Date()));
  const [isQrOpen, setIsQrOpen] = useState(false);

  const copyInviteMessage = () => {
    const message = buildInviteMessage({ nickname, groupName: name, ...INVITE_MOCK });
    navigator.clipboard
      .writeText(message)
      .then(() => showToast('링크 복사 완료'))
      .catch(() => showToast('링크를 복사하지 못했어요', { hasCheck: false }));
  };

  const showNotReady = () => showToast(NOT_READY_MESSAGE, { hasCheck: false });

  /** QrModal이 Esc 리스너를 다시 붙이지 않도록 같은 함수를 넘깁니다. */
  const closeQr = useCallback(() => setIsQrOpen(false), []);

  return (
    <main className="flex h-full flex-col bg-grey-50 pt-[env(safe-area-inset-top)]">
      <div className="flex min-h-0 flex-1 flex-col gap-14 overflow-y-auto">
        <div className="flex flex-col gap-2">
          <TopBar onBack={() => navigate(-1)} />
          <PageTitle
            title={`'${name}' 그룹이 만들어졌어요`}
            description={
              <>
                친구들을 초대하고 함께 미션을 시작해요
                <br />
                10명까지 참여할 수 있어요
              </>
            }
          />
        </div>
        <div className="flex flex-col items-center gap-10 px-4">
          <GroupProfile emoji={emoji} name={name} createdDate={createdDate} />
          <div className="flex w-full flex-col gap-4">
            <InviteLinkField
              label="초대 링크 및 코드"
              link={INVITE_MOCK.link}
              onCopy={copyInviteMessage}
            />
            <Button variant="kakao" onClick={showNotReady}>
              <KakaoIcon />
              카카오톡으로 공유하기
            </Button>
            <Button variant="outline" onClick={() => setIsQrOpen(true)}>
              <QrIcon className="size-4.5 text-grey-1000" />
              QR코드로 초대하기
            </Button>
          </div>
        </div>
      </div>
      <BottomCta label="완료" onClick={showNotReady} />
      <QrModal isOpen={isQrOpen} onClose={closeQr} emoji={emoji} name={name} />
    </main>
  );
}
