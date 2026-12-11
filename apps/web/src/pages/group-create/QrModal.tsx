import { useRef } from 'react';

import { CloseIcon, DownloadIcon } from '@/shared/icons';
import { useCloseOnEscape } from '@/shared/lib/use-close-on-escape';
import { useFocusTrap } from '@/shared/lib/use-focus-trap';
import { GroupProfile } from '@/shared/ui/group-profile';
import { Scrim } from '@/shared/ui/scrim';
import { useToast } from '@/shared/ui/toast';

import qrMock from './assets/qr-mock.png';

interface QrModalProps {
  isOpen: boolean;
  /** x, 바깥, Esc를 누르면 불립니다. */
  onClose: () => void;
  emoji: string;
  name: string;
}

/**
 * 초대 QR코드를 띄우는 팝업입니다. QR을 PNG로 내려받을 수 있습니다.
 *
 * @remarks QR은 그룹 만들기 API가 붙기 전까지 시안의 이미지를 씁니다. 앱(WebView)의 사진첩 저장은 앱 브리지가 생기면 붙입니다.
 * 열려 있는 동안 포커스는 팝업 안에서만 돌고, 닫으면 팝업을 연 버튼으로 돌아갑니다.
 */
export function QrModal({ isOpen, onClose, emoji, name }: QrModalProps) {
  const showToast = useToast();
  const dialogRef = useRef<HTMLDivElement>(null);

  useCloseOnEscape(isOpen, onClose);
  useFocusTrap(isOpen, dialogRef);

  return (
    <>
      <Scrim isOpen={isOpen} onClick={onClose} isStrong />
      {isOpen ? (
        <div
          ref={dialogRef}
          role="dialog"
          aria-modal
          aria-label="QR코드로 초대하기"
          className="fixed top-1/2 left-1/2 z-50 flex w-75 -translate-1/2 flex-col items-center gap-4 rounded-3xl bg-white px-6 pt-8 pb-6"
        >
          <button
            type="button"
            aria-label="닫기"
            onClick={onClose}
            className="absolute top-2 right-2 flex size-10 items-center justify-center text-grey-1000"
          >
            <CloseIcon className="size-5.5" />
          </button>
          <GroupProfile emoji={emoji} name={name} />
          <img src={qrMock} alt="초대 QR코드" className="size-40" />
          <a
            href={qrMock}
            download="omica-invite-qr.png"
            onClick={() => showToast('이미지 저장 완료')}
            className="flex h-9 items-center gap-1 rounded-full border border-grey-100 bg-white px-3.5 text-body-s-semibold text-grey-900"
          >
            <DownloadIcon className="size-4 text-grey-1000" />
            이미지로 저장하기
          </a>
        </div>
      ) : null}
    </>
  );
}
