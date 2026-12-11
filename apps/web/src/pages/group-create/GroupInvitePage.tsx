import { useCallback, useEffect, useState } from 'react';
import { Navigate, useNavigate } from 'react-router';

import { KakaoIcon, QrIcon } from '@/shared/icons';
import { BottomCta } from '@/shared/ui/bottom-cta';
import { Button } from '@/shared/ui/button';
import { GroupProfile } from '@/shared/ui/group-profile';
import { PageTitle } from '@/shared/ui/page-title';
import { useToast } from '@/shared/ui/toast';
import { TopBar } from '@/shared/ui/top-bar';

import { useGroupCreateStore } from './group-create-store';
import { buildInviteLink, buildInviteMessage, buildInviteText, formatCreatedDate } from './invite';
import { InviteLinkField } from './InviteLinkField';
import { preloadKakaoSdk, shareInviteToKakao } from './kakao-share';
import { QrModal } from './QrModal';

/** 그룹 홈이 아직 없어서 띄우는 안내입니다. */
const NOT_READY_MESSAGE = '아직 준비 중이에요';

/**
 * @description 그룹 만들기의 마지막 화면. 만든 그룹을 보여 주고 친구를 초대합니다.
 *
 * @remarks 그룹 이름, 이모지, 최대 인원, 초대 코드와 링크, 개설일은 그룹 만들기 응답(`createdRoom`)을 씁니다. QR은 초대 링크로 그립니다.
 * 새로고침 등으로 응답이 사라졌으면 그룹 만들기 처음으로 돌려보냅니다.
 * @name GroupInvitePage
 */
export function GroupInvitePage() {
  const navigate = useNavigate();
  const showToast = useToast();
  const room = useGroupCreateStore((state) => state.createdRoom);
  const [isQrOpen, setIsQrOpen] = useState(false);

  /** QrModal이 Esc 리스너를 다시 붙이지 않도록 같은 함수를 넘깁니다. */
  const closeQr = useCallback(() => setIsQrOpen(false), []);

  useEffect(preloadKakaoSdk, []);

  if (!room) return <Navigate to="/groups/new" replace />;

  const { name, emoji } = room;
  const inviteLink = buildInviteLink(room.inviteCode);

  const copyInviteMessage = () => {
    const message = buildInviteMessage({
      nickname: room.myNickname,
      groupName: name,
      code: room.inviteCode,
      link: inviteLink,
    });
    navigator.clipboard
      .writeText(message)
      .then(() => showToast('링크 복사 완료'))
      .catch(() => showToast('링크를 복사하지 못했어요', { hasCheck: false }));
  };

  const showNotReady = () => showToast(NOT_READY_MESSAGE, { hasCheck: false });

  const shareToKakao = () => {
    const text = buildInviteText({
      nickname: room.myNickname,
      groupName: name,
      code: room.inviteCode,
    });
    shareInviteToKakao({ text, link: inviteLink }).catch(() =>
      showToast('카카오톡으로 공유하지 못했어요', { hasCheck: false }),
    );
  };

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
                {room.maxMembers}명까지 참여할 수 있어요
              </>
            }
          />
        </div>
        <div className="flex flex-col items-center gap-10 px-4">
          <GroupProfile
            emoji={emoji}
            name={name}
            createdDate={formatCreatedDate(new Date(room.createdAt))}
          />
          <div className="flex w-full flex-col gap-4">
            <InviteLinkField
              label="초대 링크 및 코드"
              link={inviteLink}
              onCopy={copyInviteMessage}
            />
            <Button variant="kakao" onClick={shareToKakao}>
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
      <QrModal isOpen={isQrOpen} onClose={closeQr} emoji={emoji} name={name} link={inviteLink} />
    </main>
  );
}
