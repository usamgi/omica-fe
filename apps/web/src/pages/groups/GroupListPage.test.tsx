import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes, useLocation } from 'react-router';
import { describe, expect, it } from 'vitest';

import { GroupListPage } from './GroupListPage';

function CurrentPath() {
  return <p>현재 경로: {useLocation().pathname}</p>;
}

function renderPage() {
  render(
    <MemoryRouter initialEntries={['/groups']}>
      <Routes>
        <Route path="/groups" element={<GroupListPage />} />
        <Route path="*" element={<CurrentPath />} />
      </Routes>
    </MemoryRouter>,
  );
}

describe('GroupListPage', () => {
  it('처음에는 전체가 골라져 있고 모든 그룹을 보여 준다', () => {
    renderPage();

    expect(screen.getByRole('button', { name: '전체 3' })).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getAllByRole('link')).toHaveLength(3);
  });

  it('열림을 누르면 내가 올려 열린 그룹만 남는다', async () => {
    const user = userEvent.setup();
    renderPage();

    await user.click(screen.getByRole('button', { name: '열림 1' }));

    expect(screen.getByRole('button', { name: '열림 1' })).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByRole('button', { name: '전체 3' })).toHaveAttribute('aria-pressed', 'false');
    expect(screen.getAllByRole('link').map((link) => link.textContent)).toEqual([
      expect.stringContaining('회사 동기'),
    ]);
  });

  it('잠김을 누르면 내가 아직 안 올린 그룹만 남는다', async () => {
    const user = userEvent.setup();
    renderPage();

    await user.click(screen.getByRole('button', { name: '잠김 2' }));

    expect(screen.getAllByRole('link')).toHaveLength(2);
    expect(screen.queryByRole('link', { name: /회사 동기/ })).not.toBeInTheDocument();
  });

  it('그룹 카드를 누르면 그 그룹 상세로 간다', async () => {
    const user = userEvent.setup();
    renderPage();

    await user.click(screen.getByRole('link', { name: /우리 가족/ }));

    expect(screen.getByText('현재 경로: /groups/family')).toBeInTheDocument();
  });

  it('더하기 버튼을 누르면 그룹 만들기로 간다', async () => {
    const user = userEvent.setup();
    renderPage();

    await user.click(screen.getByRole('button', { name: '그룹 만들기' }));

    expect(screen.getByText('현재 경로: /groups/new')).toBeInTheDocument();
  });
});
