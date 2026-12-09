import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router';
import { beforeEach, describe, expect, it } from 'vitest';

import { Toast } from '@/shared/ui/toast';
import { useToastStore } from '@/shared/ui/toast/toast-store';

import { useGroupCreateStore } from './group-create-store';
import { GroupNicknamePage } from './GroupNicknamePage';

function renderNicknamePage() {
  render(
    <MemoryRouter>
      <GroupNicknamePage />
      <Toast />
    </MemoryRouter>,
  );
}

describe('GroupNicknamePage', () => {
  beforeEach(() => {
    useGroupCreateStore.setState({ name: '우3기', emoji: '🐣', nickname: '' });
    useToastStore.setState({ showCount: 0, message: '', hasCheck: true, isOpen: false });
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

  it('닉네임을 입력하면 다음 버튼이 켜지고, 누르면 준비 중이라고 알린다', async () => {
    renderNicknamePage();

    await userEvent.type(screen.getByRole('textbox', { name: '닉네임' }), '셀린');
    await userEvent.click(screen.getByRole('button', { name: '다음' }));

    expect(screen.getByRole('status')).toHaveTextContent('아직 준비 중이에요');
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
