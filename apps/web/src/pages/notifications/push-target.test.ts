import { describe, expect, it } from 'vitest';

import { pushTarget } from './push-target';

describe('pushTarget', () => {
  it('친구 사진 업로드는 그 사진 상세로 간다', () => {
    expect(pushTarget({ type: 'PHOTO_UPLOADED', roomId: 'room-1', photoId: 'photo-1' })).toEqual({
      kind: 'photo',
      roomId: 'room-1',
      photoId: 'photo-1',
    });
  });

  it('스티커는 그 사진 상세로 간다', () => {
    expect(pushTarget({ type: 'REACTION', roomId: 'room-1', photoId: 'photo-1' })).toEqual({
      kind: 'photo',
      roomId: 'room-1',
      photoId: 'photo-1',
    });
  });

  it('사진 푸시에 사진 id가 없으면 홈으로 간다', () => {
    expect(pushTarget({ type: 'REACTION', roomId: 'room-1', roomPhotoId: '301' })).toEqual({
      kind: 'path',
      path: '/home',
    });
  });

  it('한마디와 채팅은 그 그룹 채팅으로 간다', () => {
    expect(pushTarget({ type: 'COMMENT', roomId: 'room-1', photoId: 'photo-1' })).toEqual({
      kind: 'path',
      path: '/groups/room-1/chat',
    });
    expect(pushTarget({ type: 'CHAT', roomId: 'room-1', messageId: '7' })).toEqual({
      kind: 'path',
      path: '/groups/room-1/chat',
    });
  });

  it('새 멤버와 그룹 이름 변경은 그 그룹으로 간다', () => {
    expect(pushTarget({ type: 'ROOM_JOINED', roomId: 'room-1' })).toEqual({
      kind: 'path',
      path: '/groups/room-1',
    });
    expect(pushTarget({ type: 'ROOM_RENAMED', roomId: 'room-1' })).toEqual({
      kind: 'path',
      path: '/groups/room-1',
    });
  });

  it('오늘의 단어, 마감 리마인드, 커뮤니티, 모르는 종류는 홈으로 간다', () => {
    const home = { kind: 'path', path: '/home' };
    expect(pushTarget({ type: 'WORD_ARRIVED' })).toEqual(home);
    expect(pushTarget({ type: 'DEADLINE_REMINDER' })).toEqual(home);
    expect(pushTarget({ type: 'COMMUNITY_COMMENT', postId: '3' })).toEqual(home);
    expect(pushTarget({ type: 'SOMETHING_NEW', roomId: 'room-1' })).toEqual(home);
  });

  it('그룹을 알 수 없으면 홈으로 간다', () => {
    expect(pushTarget({ type: 'CHAT' })).toEqual({ kind: 'path', path: '/home' });
  });

  it('서버에서 온 그룹 id는 주소 조각으로 인코딩한다', () => {
    expect(pushTarget({ type: 'ROOM_JOINED', roomId: '../a b' })).toEqual({
      kind: 'path',
      path: '/groups/..%2Fa%20b',
    });
  });
});
