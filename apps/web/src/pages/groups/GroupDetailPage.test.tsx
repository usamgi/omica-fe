import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes, useLocation } from 'react-router';
import { afterEach, describe, expect, it } from 'vitest';

import { Toast } from '@/shared/ui/toast';
import { useToastStore } from '@/shared/ui/toast/toast-store';

import { GroupDetailPage } from './GroupDetailPage';

function CurrentPath() {
  return <p>현재 경로: {useLocation().pathname}</p>;
}

function renderDetail(groupId: string, previousPath?: string) {
  const entries = previousPath ? [previousPath, `/groups/${groupId}`] : [`/groups/${groupId}`];
  render(
    <MemoryRouter initialEntries={entries}>
      <Routes>
        <Route path="/groups/:groupId" element={<GroupDetailPage />} />
        <Route path="*" element={<CurrentPath />} />
      </Routes>
      <Toast />
    </MemoryRouter>,
  );
}

describe('GroupDetailPage', () => {
  afterEach(() => {
    useToastStore.setState({ isOpen: false, message: '' });
  });

  it('제목에 그룹 이름과 즐겨찾기 별을 보여 준다', () => {
    renderDetail('family');

    const title = screen.getByRole('heading', { level: 1 });
    expect(title).toHaveTextContent('우리 가족');
    expect(screen.getByRole('img', { name: '즐겨찾기' })).toBeInTheDocument();
  });

  it('잠긴 그룹에서 공유를 누르면 아직 잠긴 그룹이라고 알린다', async () => {
    const user = userEvent.setup();
    renderDetail('family');

    await user.click(screen.getByRole('button', { name: '공유하기' }));

    expect(screen.getByRole('status')).toHaveTextContent('아직 잠긴 그룹이에요');
  });

  it('열린 그룹에서 공유를 누르면 오늘의 공유하기 화면으로 간다', async () => {
    const user = userEvent.setup();
    renderDetail('company');

    await user.click(screen.getByRole('button', { name: '공유하기' }));

    expect(screen.getByText('현재 경로: /groups/company/share/2026-11-26')).toBeInTheDocument();
  });

  it('다른 날을 고르고 공유를 누르면 그날의 공유하기 화면으로 간다', async () => {
    const user = userEvent.setup();
    renderDetail('company');

    await user.click(screen.getByRole('button', { name: /가위바위보/ }));
    await user.click(screen.getByRole('button', { name: '공유하기' }));

    expect(screen.getByText('현재 경로: /groups/company/share/2026-11-24')).toBeInTheDocument();
  });

  it('아무도 안 올린 날에 공유를 누르면 참여한 멤버가 없다고 알린다', async () => {
    const user = userEvent.setup();
    renderDetail('company');

    await user.click(screen.getByRole('button', { name: /붕어빵/ }));
    await user.click(screen.getByRole('button', { name: '공유하기' }));

    expect(screen.getByRole('status')).toHaveTextContent('참여한 멤버가 없어요');
    expect(screen.queryByText(/현재 경로/)).not.toBeInTheDocument();
  });

  it('앞 화면에서 들어왔으면 뒤로 가기가 그 화면으로 돌아간다', async () => {
    const user = userEvent.setup();
    renderDetail('family', '/home');

    await user.click(screen.getByRole('button', { name: '뒤로 가기' }));

    expect(screen.getByText('현재 경로: /home')).toBeInTheDocument();
  });

  it('주소로 바로 들어왔으면 뒤로 가기가 그룹 리스트로 간다', async () => {
    const user = userEvent.setup();
    renderDetail('family');

    await user.click(screen.getByRole('button', { name: '뒤로 가기' }));

    expect(screen.getByText('현재 경로: /groups')).toBeInTheDocument();
  });

  it('없는 그룹이면 찾을 수 없다고 알리고 뒤로 갈 수 있다', async () => {
    const user = userEvent.setup();
    renderDetail('unknown');

    expect(screen.getByText('그룹을 찾을 수 없어요')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: '뒤로 가기' }));
    expect(screen.getByText('현재 경로: /groups')).toBeInTheDocument();
  });

  it('오늘 내가 안 올린 그룹은 촬영하기 칸이 맨 앞이고 친구 사진이 가려진다', () => {
    renderDetail('college');

    const slots = screen.getAllByRole('listitem');
    expect(slots[0]).toHaveTextContent('촬영하기');
    expect(screen.getByRole('figure', { name: '채원의 가려진 사진' })).toBeInTheDocument();
    expect(screen.getByText('서현')).toBeInTheDocument();
  });

  it('오늘 내가 올린 그룹은 내 사진이 맨 앞이고 친구 사진이 열린다', () => {
    renderDetail('company');

    expect(screen.queryByRole('button', { name: /촬영하기/ })).not.toBeInTheDocument();
    expect(screen.getAllByRole('listitem')[0]).toContainElement(
      screen.getByRole('figure', { name: '나의 사진' }),
    );
    expect(screen.getByRole('figure', { name: '도윤의 사진' })).toBeInTheDocument();
  });

  it('설정 아이콘을 누르면 그 그룹의 설정으로 간다', async () => {
    const user = userEvent.setup();
    renderDetail('college');

    await user.click(screen.getByRole('button', { name: '그룹 설정' }));

    expect(screen.getByText('현재 경로: /groups/college/settings')).toBeInTheDocument();
  });

  it('촬영하기를 누르면 카메라로 간다', async () => {
    const user = userEvent.setup();
    renderDetail('college');

    await user.click(screen.getByRole('button', { name: /촬영하기/ }));

    expect(screen.getByText('현재 경로: /camera')).toBeInTheDocument();
  });

  it('사진 칸을 누르면 그날 그 사진의 상세로 간다', async () => {
    const user = userEvent.setup();
    renderDetail('company');

    await user.click(screen.getByRole('button', { name: '도윤의 사진 크게 보기' }));

    expect(
      screen.getByText('현재 경로: /groups/company/photos/2026-11-26/doyun'),
    ).toBeInTheDocument();
  });

  it('날짜 탭을 누르면 그날 단어와 사진으로 바뀐다', async () => {
    const user = userEvent.setup();
    renderDetail('college');

    await user.click(screen.getByRole('button', { name: /가위바위보/ }));

    expect(screen.getByRole('button', { name: /가위바위보/ })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    expect(screen.getByRole('heading', { level: 2 })).toHaveTextContent('가위바위보');
    expect(screen.getByText('11. 24 미션 · 4명 참여')).toBeInTheDocument();
    expect(screen.getAllByRole('figure')).toHaveLength(4);
  });

  it('아무도 안 올린 날을 고르면 참여한 멤버가 없다고 알린다', async () => {
    const user = userEvent.setup();
    renderDetail('college');

    await user.click(screen.getByRole('button', { name: /붕어빵/ }));

    expect(screen.getByText('참여한 멤버가 없어요')).toBeInTheDocument();
    expect(screen.queryByRole('listitem')).not.toBeInTheDocument();
  });
});
