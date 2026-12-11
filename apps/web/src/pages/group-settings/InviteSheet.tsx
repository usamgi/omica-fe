import { useCallback, useState } from 'react';

import { buildInviteMessage, INVITE_MOCK } from '@/pages/group-create/invite';
import { InviteLinkField } from '@/pages/group-create/InviteLinkField';
import { QrModal } from '@/pages/group-create/QrModal';
import { KakaoIcon, QrIcon } from '@/shared/icons';
import { BottomSheet } from '@/shared/ui/bottom-sheet';
import { Button } from '@/shared/ui/button';
import { useToast, useToastBottomOffset } from '@/shared/ui/toast';

/** 토스트를 시트(높이 389px) 위 28px에 띄웁니다. 시트 아래쪽 버튼을 가리지 않게 합니다. */
const TOAST_ABOVE_SHEET_OFFSET = 417;

interface InviteSheetProps {
  isOpen: boolean;
  onClose: () => void;
  groupName: string;
  emoji: string;
  /** 초대 문구에 들어가는 이 그룹에서의 내 닉네임 */
  nickname: string;
}

/**
 * @description 그룹에 친구를 초대하는 시트. 그룹 내 설정의 "친구 초대하기"로 엽니다.
 *
 * @remarks 그룹 만들기의 초대 화면과 같은 동작입니다. 초대 링크는 서버가 붙기 전까지 목 데이터이고, 카카오톡 공유는 아직 준비 중 안내만 띄웁니다. QR코드는 시트 위에 팝업으로 뜹니다.
 * @internal
 */
export function InviteSheet({ isOpen, onClose, groupName, emoji, nickname }: InviteSheetProps) {
  const showToast = useToast();
  const [isQrOpen, setIsQrOpen] = useState(false);

  const copyInviteMessage = () => {
    const message = buildInviteMessage({ nickname, groupName, ...INVITE_MOCK });
    navigator.clipboard
      .writeText(message)
      .then(() => showToast('링크 복사 완료'))
      .catch(() => showToast('링크를 복사하지 못했어요', { hasCheck: false }));
  };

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
        description="10명까지 참여할 수 있어요"
      >
        {isOpen ? <ToastAboveSheet /> : null}
        <div className="flex flex-col gap-4 px-4 pt-4">
          <InviteLinkField label="초대 링크" link={INVITE_MOCK.link} onCopy={copyInviteMessage} />
          <Button
            variant="kakao"
            onClick={() => showToast('아직 준비 중이에요', { hasCheck: false })}
          >
            <KakaoIcon />
            카카오톡으로 공유하기
          </Button>
          <Button variant="outline" onClick={() => setIsQrOpen(true)}>
            <QrIcon className="size-4.5 text-grey-1000" />
            QR코드로 초대하기
          </Button>
        </div>
      </BottomSheet>
      {/* QR 팝업의 막(z-40)이 시트(z-50)까지 덮도록 한 층 위에 둔다 */}
      <div className="relative z-60">
        <QrModal
          isOpen={isQrOpen}
          onClose={closeQr}
          emoji={emoji}
          name={groupName}
          link={INVITE_MOCK.link}
        />
      </div>
    </>
  );
}

/** 시트가 열린 동안만 그려져 토스트를 시트 위로 올립니다. */
function ToastAboveSheet() {
  useToastBottomOffset(TOAST_ABOVE_SHEET_OFFSET);
  return null;
}
