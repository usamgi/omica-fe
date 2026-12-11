import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router';
import { describe, expect, it } from 'vitest';

import { NoticeDetailPage } from './NoticeDetailPage';
import { NoticeListPage } from './NoticeListPage';

function renderNotices(initialEntries: string[], initialIndex?: number) {
  render(
    <MemoryRouter initialEntries={initialEntries} initialIndex={initialIndex}>
      <Routes>
        <Route path="/profile" element={<p>프로필 화면</p>} />
        <Route path="/profile/notices" element={<NoticeListPage />} />
        <Route path="/profile/notices/:noticeId" element={<NoticeDetailPage />} />
      </Routes>
    </MemoryRouter>,
  );
}

describe('NoticeListPage', () => {
  it('최근 공지를 맨 위에 보여 준다', () => {
    renderNotices(['/profile/notices']);

    const cards = within(screen.getByRole('list', { name: '공지 목록' })).getAllByRole('button');
    expect(cards[0]).toHaveTextContent(
      '서비스 이용약관 및 개인정보 처리방침 개정 안내 (2027년 3월 1일 시행)2027.02.28',
    );
    expect(cards.at(-1)).toHaveTextContent('2027.02.20');
  });

  it('공지 카드를 누르면 그 공지의 상세로 간다', async () => {
    renderNotices(['/profile/notices']);

    await userEvent.click(screen.getByRole('button', { name: /오늘의 미션 알림 설정 안내/ }));

    expect(screen.getByRole('heading', { name: '오늘의 미션 알림 설정 안내' })).toBeInTheDocument();
    expect(screen.getByText(/오늘의 단어가 도착하면 알림으로 알려드려요/)).toBeInTheDocument();
  });

  it('상세에서 뒤로 가기를 누르면 공지 목록으로 돌아온다', async () => {
    renderNotices(['/profile/notices']);
    await userEvent.click(screen.getByRole('button', { name: /오늘의 미션 알림 설정 안내/ }));

    await userEvent.click(screen.getByRole('button', { name: '뒤로 가기' }));

    expect(screen.getByRole('list', { name: '공지 목록' })).toBeInTheDocument();
  });

  it('목록에서 뒤로 가기를 누르면 프로필로 돌아간다', async () => {
    renderNotices(['/profile', '/profile/notices'], 1);

    await userEvent.click(screen.getByRole('button', { name: '뒤로 가기' }));

    expect(screen.getByText('프로필 화면')).toBeInTheDocument();
  });

  it('없는 공지 번호로 들어오면 공지 목록을 보여 준다', () => {
    renderNotices(['/profile/notices/999']);

    expect(screen.getByRole('list', { name: '공지 목록' })).toBeInTheDocument();
  });
});
