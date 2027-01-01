import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useLocation, useParams, useSearchParams } from 'react-router';

import { isMissingRoom } from '@/pages/groups/room-error';
import type { ChatLeftView } from '@/services/chat/chat-types';
import { chatQueries } from '@/services/chat/queries';
import { useLeaveChat } from '@/services/chat/use-leave-chat';
import { useGoBack } from '@/shared/hooks/use-go-back';
import { QueryFallback } from '@/shared/ui/query-fallback';
import { TopBar } from '@/shared/ui/top-bar';

import { toChatRoom } from './chat-mapper';
import { ChatConversation } from './ChatConversation';

/**
 * @description 그룹 채팅 화면. 메시지와 그룹에 올린 사진, 사진 댓글과 이모지가 한 대화에 모입니다.
 *
 * @remarks
 * 뒤로 가기로 돌아오면 떠날 때 보던 자리에서, 새로 들어오면 안 읽은 메시지가 있을 때 "여기까지 읽었어요"부터, 없으면 최근 메시지부터 엽니다. 5초마다 새 메시지를 확인하고, 끝까지 보인 메시지까지 읽은 것으로 알립니다.
 * 주소에 `?photo=`(그룹에 걸린 사진 번호)가 있으면 그 사진의 대화부터 엽니다. 뒤로 가면 들어온 화면으로 돌아가고, 그때 채팅 푸시를 다시 받게 합니다.
 * @name GroupChatPage
 */
export function GroupChatPage() {
  const { groupId = '' } = useParams();
  const [searchParams] = useSearchParams();
  const roomPhotoId = Number(searchParams.get('photo')) || undefined;
  const goBack = useGoBack(`/groups/${groupId}`);
  const queryClient = useQueryClient();
  const { queryKey: leftViewKey } = chatQueries.leftView(groupId, useLocation().key);
  const leftView = queryClient.getQueryData(leftViewKey);
  const messagesQuery = chatQueries.messages(groupId, roomPhotoId);
  const chat = useQuery({
    ...messagesQuery,
    initialData: leftView?.page,
    select: (page) => toChatRoom(page, Date.now(), roomPhotoId),
  });
  useLeaveChat(groupId);

  const saveLeftView = (view: Omit<ChatLeftView, 'page'>) => {
    const page = queryClient.getQueryData(messagesQuery.queryKey);
    if (page) queryClient.setQueryData(leftViewKey, { page, ...view });
  };

  return (
    <main className="flex h-full flex-col bg-grey-50 pt-[env(safe-area-inset-top)]">
      <TopBar
        onBack={goBack}
        title={chat.data?.name}
        subtitle={chat.data && `멤버 ${chat.data.memberCount}명`}
      />
      {chat.data ? (
        <ChatConversation
          roomId={groupId}
          room={chat.data}
          restoredView={leftView}
          onLeave={saveLeftView}
          onLoadNewer={() => {
            if (!chat.isFetching) void chat.refetch();
          }}
        />
      ) : isMissingRoom(chat.error) ? (
        <p className="px-5 pt-10 text-center text-body-s-medium text-grey-500">
          그룹을 찾을 수 없어요
        </p>
      ) : (
        <QueryFallback
          subject="대화"
          isPending={chat.isPending}
          error={chat.error}
          onRetry={chat.refetch}
        />
      )}
    </main>
  );
}
