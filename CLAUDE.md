# omica-fe

오늘의 미션 카메라 프론트엔드. 오늘의 키워드에 맞는 사진을 찍고, 그룹 친구들의 같은 주제 사진을 나란히 보는 앱이다. 앱은 React Native(Expo) 껍데기 안에서 React 웹을 WebView로 띄운다. 서버 API는 백엔드 명세를 받은 뒤 붙인다.

## 스택

pnpm 12 workspace, Node 22, TypeScript 6, Tailwind CSS 4, Vitest.

- `apps/mobile`: Expo SDK 58, expo-router, React Native 0.88, Uniwind(RN에서 Tailwind `className`). 작업 전에 `apps/mobile/AGENTS.md`를 따른다
- `apps/web`: React 19, Vite 8
- `packages/shared`: 두 앱이 함께 쓰는 코드(`@mission/shared`)

상태 관리는 서버 상태 TanStack Query, 전역 상태 Zustand, 폼 React Hook Form을 쓴다. 화면은 web에 있으므로 `apps/web`에 설치되어 있다.

## 명령어

```bash
pnpm mobile       # Expo 개발 서버
pnpm web          # http://localhost:5173
pnpm mobile:testflight  # iOS staging 빌드를 TestFlight에 올린다. 나머지 EAS 명령은 pnpm mobile:eas <명령>
pnpm mobile:record -m "설명"  # 최근 앱 빌드를 GitHub Release로 기록하고 Discord로 알린다. -p ios|android로 고른다
pnpm typecheck    # 전체 타입체크
pnpm lint         # 전체 ESLint. 경고도 실패
pnpm test         # 전체 Vitest
pnpm format       # Prettier
pnpm pr           # push 하고 develop 대상 PR 열기/갱신. --dry-run은 .pr-body.md만 만든다
```

네이티브 라이브러리는 `pnpm mobile:install <패키지>`로 설치한다. 작업을 마치기 전에 `pnpm typecheck`, `pnpm lint`, `pnpm test`를 돌린다.

## 작업 원칙

1. 코딩 전에 생각한다. 가정을 말로 적고, 해석이 여럿이면 고르지 말고 보여 주고, 더 단순한 길이 있으면 말한다. 모호하면 멈추고 묻는다.
2. 단순함이 먼저다. 요청한 것만 만든다. 한 번 쓰는 코드에 추상화를 씌우지 않고, 요청 없는 설정 가능성과 일어나지 않을 에러 처리를 넣지 않는다. 200줄을 50줄로 쓸 수 있으면 다시 쓴다.
3. 필요한 곳만 고친다. 요청과 무관한 코드, 주석, 포맷을 건드리지 않는다. 내 변경이 만든 고아만 지우고, 원래 있던 dead code는 말만 한다. 바뀐 줄마다 요청으로 거슬러 올라갈 수 있어야 한다.
4. 성공 조건을 먼저 정한다. "버그를 고친다"가 아니라 "재현 테스트를 쓰고 통과시킨다"로 바꾼다. 여러 단계면 단계마다 확인 방법을 붙인다.
5. 공통 컴포넌트를 먼저 찾는다. 컴포넌트를 만들기 전에 `src/shared/ui`에 같은 역할이 있는지 확인하고, 있으면 그것을 쓴다. 없으면 만든다. 있는데 시안과 조금 다르면(색, 크기, 구조) 공통 컴포넌트를 고칠지 새 컴포넌트를 만들지 내가 정하지 않고 사용자에게 묻는다. 다른 점을 짚어서 보여 주고 결정을 기다린다.

## 코드 규칙

- 이름: 컴포넌트·타입은 PascalCase, 함수·변수는 camelCase, 상수는 UPPER_SNAKE_CASE, 훅은 `use` 접두사, 폴더는 kebab-case
- `any`를 쓰지 않는다. 함수 하나는 한 가지 책임만 진다
- 리팩터링 검토 기준(절대 제한은 아니다): 파일 400~500줄, 컴포넌트 200줄, 함수 70줄, props 5개, 중첩 3단계
- 테스트: 핵심 로직은 Vitest로 테스트한다. 테스트 파일은 대상 옆에 `*.test.ts(x)`로 둔다. 앱은 react-native를 import하지 않는 순수 TS 로직만 테스트한다

## 스타일

- Tailwind 4라 설정은 `tailwind.config`가 아니라 엔트리 CSS의 `@theme`에 한다. mobile은 `apps/mobile/src/global.css`, web은 `apps/web/src/index.css`와 그 파일이 불러오는 `apps/web/src/styles/tokens/`
- 간격은 `margin` 클래스(`mt-`, `mx-auto` 등) 대신 부모의 `gap`, `space-*`, `padding`으로 준다. 가운데 정렬은 `justify-center`로 한다. 배지가 잘리지 않게 바깥으로 넓히는 음수 margin처럼 다른 방법이 없을 때만 쓴다
- `apps/mobile/src/uniwind-types.d.ts`는 Metro가 생성한다. 손으로 고치지 않는다
- import는 같은 폴더와 그 아래면 `./`, 위 폴더로 올라가야 하면 `../` 대신 `@/` 별칭을 쓴다. 자세한 것은 `.claude/rules/imports.md`
- 앱의 상태 표시줄 글자는 기본이 어두운 색이다. 배경이 `grey-800`보다 어둡거나 같은 화면(촬영, 사진 상세 등)은 `useStatusBarStyle('light')`를 불러 흰 글자로 바꾼다. 중간 회색이면 흰 글자와 검은 글자 중 대비가 큰 쪽을 고른다

## 디자인

- Figma: https://www.figma.com/design/5sdA2yIxkdiFfjh88rkUPI/%EC%9A%B03%EA%B8%B0?node-id=946-4361&t=YIbSrTjQk7jx8w6J-4
- UI 구현·수정 시 위 시안을 기준으로 한다. 공통 컴포넌트와 시안이 다르면 임의로 맞추지 말고 묻는다.

## 환경변수

`.env.example`을 커밋하고, 실제 값은 `.env.local`에 둔다. `.env.local`은 커밋하지 않는다.

## 배포

- 앱을 배포하면(TestFlight, APK, 스토어) 작업 내용을 남겨 팀원에게 Discord로 알린다. 빌드와 업로드가 끝난 뒤 `pnpm mobile:record -p <ios|android> -m "무엇이 바뀌었는지"`를 실행하면 GitHub Release에 기록되고 Discord로 알림이 간다
- 설명은 팀원이 무엇을 확인할지 알 수 있게 쓴다. 레포가 공개라 비밀 값, 테스터 정보, APK 설치 링크는 적지 않는다
- 배포와 기록은 사용자가 지시할 때만 한다. 세부는 `docs/ios-release.md`와 `docs/android-release.md`

## Git

- 브랜치: Git-flow. `main`(배포), `develop`(개발), 기능 브랜치는 `develop`에서 `타입/이슈번호-작업이름`으로 딴다(`feat/1-webview`). 이슈 없는 작업만 번호 없이 딴다(`chore/eslint`). `main`은 PR로만 받는다. hotfix도 `hotfix/작업이름` 브랜치에서 PR로 올린다
- 최신화: PR을 열기 전과 머지하기 전에 `git fetch` 뒤 기능 브랜치가 최신 `origin/develop`을 포함하는지 확인한다(`git log HEAD..origin/develop`이 비어 있어야 한다). 뒤처졌으면 `git rebase origin/develop`으로 맞추고, `pnpm typecheck`, `pnpm lint`, `pnpm test`를 다시 통과시킨 뒤 `git push --force-with-lease`로 올린다
- 머지: 기능 브랜치 → `develop`은 PR로 Squash and Merge. 리뷰어 1명 이상 승인, CI 통과. 머지 후 기능 브랜치를 지운다
- 커밋: Conventional Commits에 한글 제목. type은 feat, fix, docs, refactor, style, chore, test. scope 괄호는 쓰지 않는다(`feat: 앱 카메라 화면 추가`). 제목은 `추가`, `수정`, `연동`처럼 명사형으로 끝내고 마침표를 찍지 않는다. 영문과 코드 뒤 조사는 붙여 쓴다(`README를`). commitlint가 `commit-msg` 훅과 CI에서 검사한다
- 이슈: GitHub Issues의 기능·버그·작업 템플릿을 쓴다. 각자 자기 작업을 등록하고, 담당자를 고르지 않으면 만든 사람이 자동으로 지정된다(`assign-author` 워크플로). 작업은 이슈를 먼저 만들고 시작한다. `pnpm pr`이 브랜치 이름의 번호로 PR 본문에 `Closes #번호`를 넣어 이슈를 연결한다. 이슈는 [칸반보드](https://github.com/orgs/usamgi/projects/1)에 자동으로 올라가고 PR이 머지되면 Done으로 옮겨진다. 세부는 `.claude/rules/git-workflow.md`
