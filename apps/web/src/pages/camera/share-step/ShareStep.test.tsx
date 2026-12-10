import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import { ShareStep } from './ShareStep';

let finishSending: () => void = () => {};

vi.mock('./send-photo', () => ({
  fakeSendPhoto: () =>
    new Promise<void>((resolve) => {
      finishSending = resolve;
    }),
}));

function renderStep() {
  const handlers = { onBack: vi.fn(), onRetake: vi.fn(), onSent: vi.fn() };
  const { unmount } = render(
    <ShareStep photoUrl="blob:shot" caption="집 가고 싶다" {...handlers} />,
  );

  return { ...handlers, unmount };
}

const card = (name: string) => screen.getByRole('button', { name: new RegExp(name) });
const sendButton = () => screen.getByRole('button', { name: '다음' });

describe('ShareStep', () => {
  it('처음 들어오면 맨 위 즐겨찾기 그룹 하나만 골라 둔다', () => {
    renderStep();

    expect(card('우리집')).toHaveAttribute('aria-pressed', 'true');
    expect(card('동아리 팀')).toHaveAttribute('aria-pressed', 'false');
    expect(sendButton()).toBeEnabled();
  });

  it('카드를 누르면 선택이 바뀌고, 모두 풀면 전송 버튼이 꺼진다', async () => {
    renderStep();

    await userEvent.click(card('동아리 팀'));
    expect(card('동아리 팀')).toHaveAttribute('aria-pressed', 'true');

    await userEvent.click(card('동아리 팀'));
    await userEvent.click(card('우리집'));
    expect(sendButton()).toBeDisabled();
  });

  it('전체 선택은 모두 고르고, 다시 누르면 모두 푼다', async () => {
    renderStep();
    const selectAll = screen.getByRole('button', { name: '전체 선택' });

    await userEvent.click(selectAll);
    expect(screen.getAllByRole('button', { pressed: true })).toHaveLength(6);

    await userEvent.click(selectAll);
    expect(sendButton()).toBeDisabled();
  });

  it('보내는 중에는 뒤로 가기와 다시찍기가 막히고, 끝나면 고른 그룹으로 알린다', async () => {
    const { onBack, onRetake, onSent } = renderStep();

    await userEvent.click(card('동아리 팀'));
    await userEvent.click(sendButton());

    expect(sendButton()).toBeDisabled();
    await userEvent.click(screen.getByRole('button', { name: '뒤로 가기' }));
    await userEvent.click(screen.getByRole('button', { name: '다시찍기' }));
    expect(onBack).not.toHaveBeenCalled();
    expect(onRetake).not.toHaveBeenCalled();

    finishSending();

    await vi.waitFor(() => expect(onSent).toHaveBeenCalledWith(['home', 'club']));
  });

  it('보내는 중에는 그룹 선택이 바뀌지 않고, 누른 순간의 그룹으로 알린다', async () => {
    const { onSent } = renderStep();

    await userEvent.click(sendButton());
    await userEvent.click(card('동아리 팀'));
    await userEvent.click(screen.getByRole('button', { name: '전체 선택' }));

    expect(card('동아리 팀')).toBeDisabled();
    expect(card('동아리 팀')).toHaveAttribute('aria-pressed', 'false');
    expect(screen.getAllByRole('button', { pressed: true })).toHaveLength(1);

    finishSending();

    await vi.waitFor(() => expect(onSent).toHaveBeenCalledWith(['home']));
  });

  it('보내는 동안 화면이 사라지면 보내기가 끝나도 알리지 않는다', async () => {
    const { onSent, unmount } = renderStep();

    await userEvent.click(sendButton());
    unmount();
    finishSending();
    await Promise.resolve();

    expect(onSent).not.toHaveBeenCalled();
  });
});
