import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router';
import { beforeEach, describe, expect, it } from 'vitest';

import { useTermsAgreementStore } from './terms-store';
import { TermDetailPage } from './TermDetailPage';
import { TermsPage } from './TermsPage';

/** 약관 동의에서 > 를 눌러 상세로 들어온 기록을 만든다 */
function renderAt(path: string) {
  render(
    <QueryClientProvider client={new QueryClient()}>
      <MemoryRouter initialEntries={['/terms', path]} initialIndex={1}>
        <Routes>
          <Route path="/terms" element={<TermsPage />} />
          <Route path="/terms/:termId" element={<TermDetailPage />} />
        </Routes>
      </MemoryRouter>
    </QueryClientProvider>,
  );
}

describe('TermDetailPage', () => {
  beforeEach(() => {
    useTermsAgreementStore.setState({ agreed: [] });
  });

  it('약관 이름을 제목으로 보여 준다', () => {
    renderAt('/terms/privacy');

    expect(screen.getByRole('heading', { name: '개인정보처리방침' })).toBeInTheDocument();
  });

  it('약관마다 노션에서 옮긴 본문을 조 제목과 함께 보여 준다', () => {
    renderAt('/terms/marketing');

    expect(screen.getByRole('heading', { name: '제1조 (목적)' })).toBeInTheDocument();
    expect(
      screen.getByText(
        '③ 운영팀은 오후 9시부터 다음 날 오전 8시까지 광고성 정보를 발송하지 않습니다.',
      ),
    ).toBeInTheDocument();
  });

  it('노션의 게시 전 확인 메모는 본문에 보여 주지 않는다', () => {
    renderAt('/terms/privacy');

    expect(
      screen.getByRole('heading', { name: '제13조 (개인정보 처리방침의 변경)' }),
    ).toBeInTheDocument();
    expect(screen.queryByText(/TODO/)).not.toBeInTheDocument();
  });

  it('동의를 누르면 그 항목이 체크된 채로 약관 동의로 돌아간다', async () => {
    renderAt('/terms/service');

    await userEvent.click(screen.getByRole('button', { name: '동의' }));

    expect(screen.getByRole('heading', { name: '서비스 이용 약관' })).toBeInTheDocument();
    expect(screen.getByRole('checkbox', { name: '서비스 이용약관에 동의 (필수)' })).toBeChecked();
    expect(
      screen.getByRole('checkbox', { name: '개인정보 수집 및 이용에 동의 (필수)' }),
    ).not.toBeChecked();
  });

  it('이미 체크한 항목에서 동의를 눌러도 체크가 풀리지 않는다', async () => {
    useTermsAgreementStore.setState({ agreed: ['marketing'] });
    renderAt('/terms/marketing');

    await userEvent.click(screen.getByRole('button', { name: '동의' }));

    expect(
      screen.getByRole('checkbox', { name: '광고 및 마케팅 수신에 동의 (선택)' }),
    ).toBeChecked();
  });

  it('뒤로 가기를 누르면 체크를 바꾸지 않고 약관 동의로 돌아간다', async () => {
    renderAt('/terms/service');

    await userEvent.click(screen.getByRole('button', { name: '뒤로 가기' }));

    expect(
      screen.getByRole('checkbox', { name: '서비스 이용약관에 동의 (필수)' }),
    ).not.toBeChecked();
  });

  it('상세가 없는 항목이면 약관 동의로 보낸다', () => {
    renderAt('/terms/age');

    expect(
      screen.getByRole('checkbox', { name: '모두 동의 (선택 정보 포함)' }),
    ).toBeInTheDocument();
  });

  it('없는 약관 주소면 약관 동의로 보낸다', () => {
    renderAt('/terms/unknown');

    expect(
      screen.getByRole('checkbox', { name: '모두 동의 (선택 정보 포함)' }),
    ).toBeInTheDocument();
  });

  it('설정에서 연 약관 주소가 잘못되면 설정으로 돌려보낸다', () => {
    render(
      <MemoryRouter initialEntries={['/settings/terms/unknown']}>
        <Routes>
          <Route path="/settings" element={<p>설정 화면</p>} />
          <Route path="/settings/terms/:termId" element={<TermDetailPage canAgree={false} />} />
        </Routes>
      </MemoryRouter>,
    );

    expect(screen.getByText('설정 화면')).toBeInTheDocument();
  });
});
