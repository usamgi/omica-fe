import { useQuery } from '@tanstack/react-query';
import { useCallback, useEffect, useState } from 'react';

import { buildInviteLink, buildInviteMessage, buildInviteText } from '@/pages/group-create/invite';
import { InviteLinkField } from '@/pages/group-create/InviteLinkField';
import { preloadKakaoSdk, shareInviteToKakao } from '@/pages/group-create/kakao-share';
import { QrModal } from '@/pages/group-create/QrModal';
import { roomsQueries } from '@/services/rooms/queries';
import type { RoomDetailResponse } from '@/services/rooms/rooms-types';
import { KakaoIcon, QrIcon } from '@/shared/icons';
import { BottomSheet } from '@/shared/ui/bottom-sheet';
import { Button } from '@/shared/ui/button';
import { useToast, useToastBottomOffset } from '@/shared/ui/toast';

/** 토스트를 시트(높이 389px) 위 28px에 띄웁니다. 시트 아래쪽 버튼을 가리지 않게 합니다. */
const TOAST_ABOVE_SHEET_OFFSET = 417;

interface InviteSheetProps {
  isOpen: boolean;
  onClose: () => void;
  /** 초대할 그룹. 초대 문구에 그룹 이름과 이 그룹에서의 내 닉네임이 들어갑니다. */
  room: RoomDetailResponse;
}

/**
 * @description 그룹에 친구를 초대하는 시트. 그룹 내 설정의 "친구 초대하기"로 엽니다.
 *
 * @remarks 그룹 만들기의 초대 화면과 같은 동작입니다. 시트를 열면 그룹의 지금 초대 코드(`GET /rooms/{roomId}/invite`)를 읽어 웹 초대 링크를 만듭니다. 코드를 읽기 전이나 읽지 못하면 복사, 공유, QR 대신 안내를 띄웁니다. QR코드는 시트 위에 팝업으로 뜹니다.
 * @internal
 */
export function InviteSheet({ isOpen, onClose, room }: InviteSheetProps) {
  const showToast = useToast();
  const [isQrOpen, setIsQrOpen] = useState(false);
  const invite = useQuery({ ...roomsQueries.invite(room.roomId), enabled: isOpen });
  const { name: groupName, emoji, myNickname: nickname } = room;
  const code = invite.data?.inviteCode;
  const link = code ? buildInviteLink(code) : '';
  /** 코드가 없을 때 링크 칸에 보이고, 복사·공유·QR을 누르면 알리는 문구 */
  const linkStatus = invite.isError
    ? '초대 링크를 불러오지 못했어요'
    : '초대 링크를 불러오는 중이에요';

  useEffect(() => {
    if (isOpen) preloadKakaoSdk();
  }, [isOpen]);

  /** 초대 코드가 있으면 그것으로 `action`을 하고, 없으면 왜 못 하는지 알립니다. */
  const withCode = (action: (inviteCode: string) => void) => () => {
    if (code) action(code);
    else
      showToast(linkStatus, {
        hasCheck: false,
      });
  };

  const copyInviteMessage = withCode((inviteCode) => {
    const message = buildInviteMessage({ nickname, groupName, code: inviteCode, link });
    navigator.clipboard
      .writeText(message)
      .then(() => showToast('링크 복사 완료'))
      .catch(() => showToast('링크를 복사하지 못했어요', { hasCheck: false }));
  });

  const shareToKakao = withCode((inviteCode) => {
    const text = buildInviteText({ nickname, groupName, code: inviteCode });
    shareInviteToKakao({ text, link }).catch(() =>
      showToast('카카오톡으로 공유하지 못했어요', { hasCheck: false }),
    );
  });

  /** QrModal이 Esc 리스너를 다시 붙이지 않도록 같은 함수를 넘깁니다. */
  const closeQr = useCallback(() => setIsQrOpen(false), []);
  /** QR 팝업이 열려 있으면 Esc는 QR만 닫는다. 시트도 같은 Esc를 들어서 함께 닫히지 않게 한다. */
  const closeSheet = () => {
    if (!isQrOpen) onClose();
  };

  return (
    <>
      <BottomSheet
        isOpen={isOpen}
        onClose={closeSheet}
        title="친구를 초대해주세요"
        description={`${room.maxMembers}명까지 참여할 수 있어요`}
      >
        {isOpen ? <ToastAboveSheet /> : null}
        <div className="flex flex-col gap-4 px-4 pt-4">
          <InviteLinkField label="초대 링크" link={link || linkStatus} onCopy={copyInviteMessage} />
          <Button variant="kakao" onClick={shareToKakao}>
            <KakaoIcon />
            카카오톡으로 공유하기
          </Button>
          <Button variant="outline" onClick={withCode(() => setIsQrOpen(true))}>
            <QrIcon className="size-4.5 text-grey-1000" />
            QR 코드로 초대하기
          </Button>
        </div>
      </BottomSheet>
      {/* QR 팝업의 막(z-40)이 시트(z-50)까지 덮도록 한 층 위에 둔다 */}
      <div className="relative z-60">
        <QrModal isOpen={isQrOpen} onClose={closeQr} emoji={emoji} name={groupName} link={link} />
      </div>
    </>
  );
}

/** 시트가 열린 동안만 그려져 토스트를 시트 위로 올립니다. */
function ToastAboveSheet() {
  useToastBottomOffset(TOAST_ABOVE_SHEET_OFFSET);
  return null;
}
