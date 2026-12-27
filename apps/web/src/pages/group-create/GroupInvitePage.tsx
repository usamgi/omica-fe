import { useCallback, useEffect, useState } from 'react';
import { Navigate, useNavigate } from 'react-router';

import { KakaoIcon, QrIcon } from '@/shared/icons';
import { useAppBack } from '@/shared/app-back/use-app-back';
import { BottomCta } from '@/shared/ui/bottom-cta';
import { Button } from '@/shared/ui/button';
import { GroupProfile } from '@/shared/ui/group-profile';
import { PageTitle } from '@/shared/ui/page-title';
import { useToast } from '@/shared/ui/toast';

import { useGroupCreateStore } from './group-create-store';
import { buildInviteLink, buildInviteMessage, buildInviteText, formatCreatedDate } from './invite';
import { InviteLinkField } from './InviteLinkField';
import { preloadKakaoSdk, shareInviteToKakao } from './kakao-share';
import { QrModal } from './QrModal';

/**
 * @description 그룹 만들기의 마지막 화면. 만든 그룹을 보여 주고 친구를 초대합니다.
 *
 * @remarks 그룹 이름, 이모지, 최대 인원, 초대 코드와 링크, 개설일은 그룹 만들기 응답(`createdRoom`)을 씁니다. QR은 초대 링크로 그립니다.
 * 새로고침 등으로 응답이 사라졌으면 그룹 만들기 처음으로 돌려보냅니다. 완료나 앱의 뒤로 가기를 누르면 홈으로 바꿔 끼웁니다. 다음 그룹을 빈 채로 만들도록, 들어오면 앞 화면들의 입력을 비웁니다.
 * @name GroupInvitePage
 */
export function GroupInvitePage() {
  const navigate = useNavigate();
  const showToast = useToast();
  const room = useGroupCreateStore((state) => state.createdRoom);
  const clearInputs = useGroupCreateStore((state) => state.clearInputs);
  const [isQrOpen, setIsQrOpen] = useState(false);
  const goHome = () => void navigate('/home', { replace: true });
  useAppBack(goHome);

  /** QrModal이 Esc 리스너를 다시 붙이지 않도록 같은 함수를 넘깁니다. */
  const closeQr = useCallback(() => setIsQrOpen(false), []);

  useEffect(preloadKakaoSdk, []);
  useEffect(clearInputs, [clearInputs]);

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
        <div className="pt-16">
          <PageTitle
            title={`'${name}' 그룹을 만들었어요`}
            description={
              <>
                친구를 초대하고 함께 미션에 참여해 보세요
                <br />
                최대 {room.maxMembers}명까지 참여할 수 있어요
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
              label="초대 링크 · 코드"
              link={inviteLink}
              onCopy={copyInviteMessage}
            />
            <Button variant="kakao" onClick={shareToKakao}>
              <KakaoIcon />
              카카오톡으로 공유하기
            </Button>
            <Button variant="outline" onClick={() => setIsQrOpen(true)}>
              <QrIcon className="size-4.5 text-grey-1000" />
              QR 코드로 초대하기
            </Button>
          </div>
        </div>
      </div>
      <BottomCta label="완료" onClick={goHome} />
      <QrModal isOpen={isQrOpen} onClose={closeQr} emoji={emoji} name={name} link={inviteLink} />
    </main>
  );
}
