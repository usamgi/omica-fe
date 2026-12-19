import { useEffect, useRef, useState } from 'react';

import { CloseIcon, DownloadIcon } from '@/shared/icons';
import { useCloseOnEscape } from '@/shared/lib/use-close-on-escape';
import { useFocusTrap } from '@/shared/lib/use-focus-trap';
import { GroupProfile } from '@/shared/ui/group-profile';
import { Scrim } from '@/shared/ui/scrim';
import { useToast } from '@/shared/ui/toast';

import { createInviteQrImage } from './invite-qr';

interface QrModalProps {
  isOpen: boolean;
  /** x, 바깥, Esc를 누르면 불립니다. */
  onClose: () => void;
  emoji: string;
  name: string;
  /** QR에 담을 초대 링크 */
  link: string;
}

/**
 * 초대 QR코드를 띄우는 팝업입니다. QR을 PNG로 내려받을 수 있습니다.
 *
 * @remarks QR은 열 때 초대 링크로 그립니다. 그리는 동안에는 같은 크기의 빈 칸을 두고, 저장 버튼은 다 그린 뒤에 보입니다. 앱(WebView)의 사진첩 저장은 앱 브리지가 생기면 붙입니다.
 * 열려 있는 동안 포커스는 팝업 안에서만 돌고, 닫으면 팝업을 연 버튼으로 돌아갑니다.
 */
export function QrModal({ isOpen, onClose, emoji, name, link }: QrModalProps) {
  const showToast = useToast();
  const dialogRef = useRef<HTMLDivElement>(null);
  const qrImage = useInviteQrImage(isOpen, link);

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
          aria-label="QR 코드로 초대하기"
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
          {qrImage ? (
            <>
              <img src={qrImage} alt="초대 QR코드" className="size-40" />
              <a
                href={qrImage}
                download="omica-invite-qr.png"
                onClick={() => showToast('이미지 저장 완료')}
                className="flex h-9 items-center gap-1 rounded-full border border-grey-100 bg-white px-3.5 text-body-s-semibold text-grey-900"
              >
                <DownloadIcon className="size-4 text-grey-1000" />
                이미지로 저장하기
              </a>
            </>
          ) : (
            <div aria-busy className="size-40" />
          )}
        </div>
      ) : null}
    </>
  );
}

/** 팝업이 열려 있는 동안 초대 링크로 QR 이미지를 그립니다. 못 그리면 안내만 띄우고 빈 칸으로 둡니다. */
function useInviteQrImage(isOpen: boolean, link: string) {
  const showToast = useToast();
  const [image, setImage] = useState<{ link: string; src: string } | null>(null);

  useEffect(() => {
    if (!isOpen) return;

    let isCancelled = false;
    createInviteQrImage(link)
      .then((src) => {
        if (!isCancelled) setImage({ link, src });
      })
      .catch(() => {
        if (!isCancelled) showToast('QR코드를 만들지 못했어요', { hasCheck: false });
      });
    return () => {
      isCancelled = true;
    };
  }, [isOpen, link, showToast]);

  return image?.link === link ? image.src : null;
}
