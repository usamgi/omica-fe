import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router';
import { beforeEach, describe, expect, it } from 'vitest';

import { useGroupCreateStore } from './group-create-store';
import { GroupNicknamePage } from './GroupNicknamePage';

function renderNicknamePage() {
  render(
    <MemoryRouter initialEntries={['/groups/new/nickname']}>
      <Routes>
        <Route path="/groups/new/nickname" element={<GroupNicknamePage />} />
        <Route path="/groups/new/invite" element={<p>멤버 초대 화면</p>} />
      </Routes>
    </MemoryRouter>,
  );
}

describe('GroupNicknamePage', () => {
  beforeEach(() => {
    useGroupCreateStore.setState({ name: '우3기', emoji: '🐣', nickname: '' });
  });

  it('닉네임을 입력하기 전에는 다음 버튼을 누를 수 없다', () => {
    renderNicknamePage();

    expect(screen.getByRole('button', { name: '다음' })).toBeDisabled();
  });

  it('빈칸만 입력하면 다음 버튼을 누를 수 없다', async () => {
    renderNicknamePage();

    await userEvent.type(screen.getByRole('textbox', { name: '닉네임' }), '   ');

    expect(screen.getByRole('button', { name: '다음' })).toBeDisabled();
  });

  it('닉네임을 입력하고 다음을 누르면 멤버 초대 화면으로 간다', async () => {
    renderNicknamePage();

    await userEvent.type(screen.getByRole('textbox', { name: '닉네임' }), '셀린');
    await userEvent.click(screen.getByRole('button', { name: '다음' }));

    expect(screen.getByText('멤버 초대 화면')).toBeInTheDocument();
  });

  it('8자를 넘게 입력하면 앞 8자만 남는다', async () => {
    renderNicknamePage();
    const input = screen.getByRole('textbox', { name: '닉네임' });

    await userEvent.type(input, '가나다라마바사아자차');

    expect(input).toHaveValue('가나다라마바사아');
  });

  it('지우기 버튼을 누르면 입력이 비고 다음 버튼이 다시 꺼진다', async () => {
    renderNicknamePage();

    await userEvent.type(screen.getByRole('textbox', { name: '닉네임' }), '셀린');
    await userEvent.click(screen.getByRole('button', { name: '입력 지우기' }));

    expect(screen.getByRole('textbox', { name: '닉네임' })).toHaveValue('');
    expect(screen.getByRole('button', { name: '다음' })).toBeDisabled();
  });
});
