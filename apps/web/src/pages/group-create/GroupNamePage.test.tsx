import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router';
import { beforeEach, describe, expect, it } from 'vitest';

import { useGroupCreateStore } from './group-create-store';
import { GroupNamePage } from './GroupNamePage';

function renderGroupName() {
  render(
    <MemoryRouter initialEntries={['/groups/new']}>
      <Routes>
        <Route path="/groups/new" element={<GroupNamePage />} />
        <Route path="/groups/new/emoji" element={<p>대표 이모지 화면</p>} />
      </Routes>
    </MemoryRouter>,
  );
}

describe('GroupNamePage', () => {
  beforeEach(() => {
    useGroupCreateStore.setState({ name: '', emoji: null });
  });

  it('그룹 이름을 입력하기 전에는 다음 버튼을 누를 수 없다', () => {
    renderGroupName();

    expect(screen.getByRole('button', { name: '다음' })).toBeDisabled();
  });

  it('빈칸만 입력하면 다음 버튼을 누를 수 없다', async () => {
    renderGroupName();

    await userEvent.type(screen.getByRole('textbox', { name: '그룹 이름' }), '   ');

    expect(screen.getByRole('button', { name: '다음' })).toBeDisabled();
  });

  it('그룹 이름을 입력하고 다음을 누르면 대표 이모지 화면으로 간다', async () => {
    renderGroupName();

    await userEvent.type(screen.getByRole('textbox', { name: '그룹 이름' }), '우3기');
    await userEvent.click(screen.getByRole('button', { name: '다음' }));

    expect(screen.getByText('대표 이모지 화면')).toBeInTheDocument();
  });

  it('8자를 넘게 입력하면 앞 8자만 남는다', async () => {
    renderGroupName();
    const input = screen.getByRole('textbox', { name: '그룹 이름' });

    await userEvent.type(input, '가나다라마바사아자차');

    expect(input).toHaveValue('가나다라마바사아');
  });

  it('이전에 입력한 그룹 이름이 남아 있으면 그대로 보여 준다', () => {
    useGroupCreateStore.setState({ name: '독서 모임' });
    renderGroupName();

    expect(screen.getByRole('textbox', { name: '그룹 이름' })).toHaveValue('독서 모임');
    expect(screen.getByRole('button', { name: '다음' })).toBeEnabled();
  });
});
