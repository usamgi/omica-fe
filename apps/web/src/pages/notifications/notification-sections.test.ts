import { describe, expect, it } from 'vitest';

import { groupNotifications } from './notification-sections';
import type { AppNotification } from './notification-types';

const NOW = new Date(2026, 11, 11, 15, 0);

function join(id: string, createdAt: Date): AppNotification {
  return {
    id,
    kind: 'join',
    actorName: '하람',
    actorAvatarUrl: '',
    groupName: '대학 친구들',
    groupId: 'college',
    createdAt: createdAt.toISOString(),
    isRead: true,
  };
}

describe('groupNotifications', () => {
  it('오늘, 어제, 이전 순으로 묶고 묶음 안은 최근 알림부터 둔다', () => {
    const sections = groupNotifications(
      [
        join('지난주', new Date(2026, 11, 4, 9, 0)),
        join('오늘 아침', new Date(2026, 11, 11, 8, 0)),
        join('어제', new Date(2026, 11, 10, 20, 0)),
        join('3일 전', new Date(2026, 11, 8, 9, 0)),
        join('오늘 오후', new Date(2026, 11, 11, 14, 0)),
      ],
      NOW,
    );

    expect(
      sections.map((section) => [section.label, section.notifications.map((n) => n.id)]),
    ).toEqual([
      ['오늘', ['오늘 오후', '오늘 아침']],
      ['어제', ['어제']],
      ['이전', ['3일 전', '지난주']],
    ]);
  });

  it('알림이 없는 묶음은 뺀다', () => {
    const sections = groupNotifications([join('3일 전', new Date(2026, 11, 8, 9, 0))], NOW);

    expect(sections.map((section) => section.label)).toEqual(['이전']);
  });

  it('알림이 없으면 빈 목록이다', () => {
    expect(groupNotifications([], NOW)).toEqual([]);
  });
});
