import * as services from './chat-services';

const isMocked = import.meta.env.MODE === 'development';

/**
 * 채팅 API가 배포되기 전까지 로컬 개발 서버(`pnpm web`)만 목업으로 답합니다. 배포 빌드와 테스트는 실제 서비스를 부릅니다.
 * 목업은 동적 import로만 불러야 배포 번들에서 빠집니다. API가 배포되면 이 파일과 `mock/`을 지우고 `chat-services`를 바로 가져다 씁니다.
 */
export const chatApi: typeof services = isMocked
  ? {
      servFetchChatMessages: async (roomId, cursor) =>
        (await import('./mock/mock-chat-server')).servFetchChatMessages(roomId, cursor),
      servSendChatMessage: async (...args) =>
        (await import('./mock/mock-chat-server')).servSendChatMessage(...args),
      servReadChat: async (...args) =>
        (await import('./mock/mock-chat-server')).servReadChat(...args),
      servFetchChatUnreadCount: async () =>
        (await import('./mock/mock-chat-server')).servFetchChatUnreadCount(),
      servLeaveChat: async () => undefined,
    }
  : services;
