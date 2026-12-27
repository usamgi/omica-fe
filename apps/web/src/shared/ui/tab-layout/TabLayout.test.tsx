import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router';
import { describe, expect, it } from 'vitest';

import { TabLayout } from './TabLayout';

function renderAt(path: string) {
  render(
    <MemoryRouter initialEntries={[path]}>
      <Routes>
        <Route element={<TabLayout />}>
          <Route path="/home" element={<p>홈 화면</p>} />
          <Route path="/groups" element={<p>그룹 화면</p>} />
        </Route>
        <Route path="/camera" element={<p>카메라 화면</p>} />
      </Routes>
    </MemoryRouter>,
  );
}

describe('TabLayout', () => {
  it('화면과 함께 탭을 보여 주고 지금 주소의 탭을 현재 페이지로 알린다', () => {
    renderAt('/groups');

    expect(screen.getByText('그룹 화면')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: '그룹' })).toHaveAttribute('aria-current', 'page');
    expect(screen.getByRole('button', { name: '홈' })).not.toHaveAttribute('aria-current');
  });

  it('탭을 누르면 그 화면으로 간다', async () => {
    renderAt('/home');

    await userEvent.click(screen.getByRole('button', { name: '그룹' }));

    expect(screen.getByText('그룹 화면')).toBeInTheDocument();
  });

  it('촬영하기 탭을 누르면 탭이 없는 카메라 화면으로 간다', async () => {
    renderAt('/home');

    await userEvent.click(screen.getByRole('button', { name: '촬영하기' }));

    expect(screen.getByText('카메라 화면')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: '홈' })).not.toBeInTheDocument();
  });
});
