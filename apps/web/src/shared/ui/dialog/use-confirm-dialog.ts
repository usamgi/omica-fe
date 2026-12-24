import { useState } from 'react';

/** 확인 팝업의 글과 확인을 누르면 할 일 */
export interface ConfirmContent {
  title: string;
  description: string;
  confirmLabel: string;
  onConfirm: () => void;
}

/**
 * @description 화면 하나가 여러 확인 팝업을 돌려 쓸 때의 상태입니다. `dialogProps`를 `Dialog`에 펼쳐 넣습니다.
 *
 * @remarks 닫히는 동안에도 글이 남도록 팝업 내용과 열림을 따로 둡니다.
 * @public
 */
export function useConfirmDialog() {
  const [content, setContent] = useState<ConfirmContent | null>(null);
  const [isOpen, setIsOpen] = useState(false);

  const open = (next: ConfirmContent) => {
    setContent(next);
    setIsOpen(true);
  };
  const close = () => setIsOpen(false);

  return {
    isOpen,
    open,
    close,
    dialogProps: {
      isOpen,
      onClose: close,
      title: content?.title ?? '',
      description: content?.description ?? '',
      confirmLabel: content?.confirmLabel ?? '',
      cancelLabel: '취소',
      onConfirm: () => {
        close();
        content?.onConfirm();
      },
    },
  };
}
