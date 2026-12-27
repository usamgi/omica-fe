import { useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';

import { blockText, REPORT_COMMENT_TEXT, REPORTED_MESSAGE } from '@/pages/groups/confirm-texts';
import { useBlockMember } from '@/services/blocks/use-block-member';
import { withoutMember } from '@/services/chat/merge-chat-page';
import { chatQueries } from '@/services/chat/queries';
import { useReport } from '@/services/reports/use-report';
import { getErrorMessage } from '@/shared/api/error-message';
import { useConfirmDialog } from '@/shared/ui/dialog';
import { useToast } from '@/shared/ui/toast';

import type { ChatMessage } from './chat-message';
import type { ChatMessageAction } from './ChatMessageMenu';

/** 꾹 누른 메시지와 그 줄의 화면 자리 */
interface OpenedMenu {
  message: ChatMessage;
  anchor: DOMRect;
}

/**
 * @description 꾹 누른 메시지의 메뉴와, 거기서 고른 신고와 차단을 맡습니다.
 *
 * @remarks 신고와 차단은 확인 팝업을 거칩니다. 차단하면 그 사람의 메시지를 대화에서 바로 뺍니다.
 */
export function useChatModeration(roomId: string) {
  const queryClient = useQueryClient();
  const showToast = useToast();
  const { mutate: report } = useReport();
  const { mutate: blockMember } = useBlockMember();
  const [menu, setMenu] = useState<OpenedMenu | null>(null);
  const { open: openConfirm, dialogProps } = useConfirmDialog();

  const openMenu = (message: ChatMessage, anchor: DOMRect) => setMenu({ message, anchor });
  const closeMenu = () => setMenu(null);

  const showError = (error: unknown) => showToast(getErrorMessage(error), { hasCheck: false });

  const reportMessage = (messageId: number) =>
    report(
      { targetType: 'CHAT_MESSAGE', roomId, targetId: String(messageId) },
      { onSuccess: () => showToast(REPORTED_MESSAGE), onError: showError },
    );

  const blockSender = (memberId: string, name: string) =>
    blockMember(memberId, {
      onSuccess: () => {
        queryClient.setQueryData(
          chatQueries.messages(roomId).queryKey,
          (page) => page && withoutMember(page, memberId),
        );
        showToast(`${name}님을 차단했어요`);
      },
      onError: showError,
    });

  const selectMenu = (action: ChatMessageAction, { id, senderId, senderName }: ChatMessage) => {
    closeMenu();
    if (action === 'report') {
      openConfirm({ ...REPORT_COMMENT_TEXT, onConfirm: () => reportMessage(id) });
    } else if (senderId !== null) {
      openConfirm({
        ...blockText(senderName),
        onConfirm: () => blockSender(senderId, senderName),
      });
    }
  };

  return { menu, openMenu, closeMenu, selectMenu, dialogProps };
}
