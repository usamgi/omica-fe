import { TermBody } from '@/pages/terms/TermBody';
import type { TermSection } from '@/pages/terms/documents/term-document';

const DELETE_ACCOUNT_GUIDE: readonly TermSection[] = [
  {
    heading: '앱에서 삭제하기',
    blocks: [
      {
        ol: [
          '오미카에 로그인해요.',
          "설정에서 '탈퇴하기'를 눌러요.",
          "안내를 확인하고 '탈퇴하기'를 누르면 계정이 삭제돼요.",
        ],
      },
    ],
  },
  {
    heading: '앱 없이 삭제 요청하기',
    blocks: [
      'team.usamgi@gmail.com으로 아래 내용을 보내 주세요. 본인 확인을 위해 추가로 여쭤볼 수 있어요.',
      {
        ul: [
          '제목: 오미카 계정 삭제 요청',
          '가입할 때 쓴 로그인 방법(카카오, Google, Apple)과 이메일 주소',
          '오미카에서 쓰는 닉네임',
        ],
      },
    ],
  },
  {
    heading: '삭제되는 정보',
    blocks: [
      {
        ul: [
          '닉네임, 이메일 주소, 소셜 로그인 연결 정보',
          '올린 사진과 한마디, 프로필 사진',
          '댓글과 이모지 반응',
        ],
      },
    ],
  },
  {
    heading: '일정 기간 보관하는 정보',
    blocks: [
      {
        ul: [
          '남은 회원 정보: 탈퇴 후 7일',
          '재가입 제한을 위한 소셜 로그인 식별자: 탈퇴 후 7일 (이용이 정지된 회원은 제한이 끝날 때까지)',
          '백업과 서버 접속 기록: 최대 14일',
        ],
      },
      '삭제한 계정은 되돌릴 수 없고, 탈퇴 후 7일 동안 다시 가입할 수 없어요.',
    ],
  },
];

/**
 * @description 계정 삭제 안내 화면
 *
 * @remarks
 * Google Play에 내는 계정 삭제 주소입니다. 앱을 지운 사람도 브라우저로 열 수 있어야 해서 로그인 없이 보여 줍니다. 앱 안에서 이 화면으로 가는 길은 없습니다.
 * @name DeleteAccountPage
 */
export function DeleteAccountPage() {
  return (
    <main className="min-h-full bg-white pt-[env(safe-area-inset-top)]">
      <h1 className="px-5 pt-8 text-heading-h1 text-grey-900">오미카(OMICA) 계정 삭제 안내</h1>
      <TermBody sections={DELETE_ACCOUNT_GUIDE} />
    </main>
  );
}
