# Git 워크플로

`CLAUDE.md`의 "Git" 절이 요약이고 이 문서가 세부다. 검사는 `commitlint.config.mjs`와 husky 훅이 하고, 이 문서는 도구가 못 잡는 판단을 적는다.

## 커밋은 지시가 있을 때만

**사용자가 "커밋해 주세요"라고 지시할 때만 커밋한다.** 작업이 끝나면 변경을 작업 트리에 둔 채 커밋 단위와 메시지 제안까지만 하고 멈춘다.

- "작업해 주세요", "진행해 주세요", 계획 문서의 "커밋한다"는 커밋 지시가 아니다.
- push, PR 생성, 머지도 지시가 있을 때만 한다.
- `main`, `develop`에 직접 커밋하거나 push 하기 전에는 사용자에게 확인한다.

## 커밋 메시지

```
<type>: <제목>

<본문>
```

- type은 `feat`, `fix`, `docs`, `refactor`, `style`, `chore`, `test`다. 실제로 검사하는 값은 `commitlint.config.mjs`의 `type-enum`이고, 바꾸려면 그쪽을 먼저 고친다.
- scope 괄호를 쓰지 않는다. `feat(app):`이 아니라 `feat:`다. 앱과 웹 중 어디를 바꿨는지 드러내야 하면 제목에 적는다(`feat: 앱 카메라 화면 추가`).
- 제목은 명사형으로 끝내고 마침표를 찍지 않는다. 영문과 코드 뒤 조사는 붙여 쓴다.
- 본문은 제목 다음 빈 줄 뒤에 쓴다. 무엇을 바꿨는지는 diff가 보여 주므로 왜 바꿨는지, 무엇을 골랐는지를 적는다. 한 줄로 끝나는 변경은 본문을 생략한다.

```
잘못: feat(app): 카메라 화면 추가
잘못: feat: 카메라 화면을 추가한다
잘못: fix: README 를 수정
바름: feat: 앱 카메라 화면 추가
바름: fix: README 오타 수정
```

앱이나 웹에 영향을 준 커밋만 보고 싶으면 scope 대신 경로로 거른다. 실제로 바뀐 파일 기준이라 사람이 붙이는 표시보다 정확하다.

```bash
git log --oneline -- apps/mobile packages/shared
git log --oneline -- apps/web packages/shared
```

## 커밋 단위

- 한 커밋에는 한 가지 변경만 담는다. 리팩터링과 기능 추가를 한 커밋에 섞지 않는다.
- 모든 커밋이 혼자서 typecheck와 test를 통과해야 한다. 작업 중간 상태(WIP)는 커밋하지 않는다.

## 브랜치

| 브랜치                   | 역할                                                                                                           |
| ------------------------ | -------------------------------------------------------------------------------------------------------------- |
| `main`                   | 배포. PR로만 받는다. `develop`에서 merge commit으로 올린다. hotfix도 `hotfix/작업이름` 브랜치에서 PR로 올린다. |
| `develop`                | 개발 통합. 기능 브랜치의 PR을 받는다.                                                                          |
| `타입/이슈번호-작업이름` | 기능 브랜치. `develop`에서 딴다(`feat/1-webview`).                                                             |
| `타입/작업이름`          | 이슈 없는 작업만 번호 없이 딴다(`chore/eslint`).                                                               |

브랜치를 따기 전에 `git fetch` 뒤 최신 `origin/develop`에서 딴다. 이슈가 있으면 `gh issue develop <번호> --base develop --name <타입>/<번호>-<작업이름> --checkout`으로 따면 이슈와 브랜치가 연결된다.

## 이슈와 칸반보드

작업은 이슈에서 시작하고, 진행 상황은 [칸반보드](https://github.com/orgs/usamgi/projects/1)에서 본다.

- 이슈는 `.github/ISSUE_TEMPLATE`의 기능(`[기능]`), 버그(`[버그]`), 작업(`[작업]`) 템플릿으로 만든다. 빈 이슈는 막혀 있다.
- 담당자를 고르지 않으면 만든 사람이 자동으로 지정된다(`.github/workflows/assign-author.yml`).
- 작업할 이슈 번호를 모르면 브랜치를 따기 전에 사용자에게 묻는다. 이슈 없이 해도 되는지는 사용자가 정한다.
- 보드의 상태는 Backlog, Ready, In progress, In review, Done이다.
- 이슈를 만들면 보드에 자동으로 올라간다. 이슈가 연결된 PR이 머지되거나 이슈가 닫히면 Done으로 옮겨진다.
- 레포 기본 브랜치가 `develop`이라 `develop`으로 가는 PR의 `Closes #번호`로 이슈가 닫힌다.

## PR

- `pnpm pr`이 push와 `develop` 대상 PR 생성을 한 번에 한다. 사용법은 `docs/pr-guide.md`에 있다.
- `pnpm pr`이 브랜치 이름의 번호로 본문에 `Closes #번호`를 넣는다. 그 이슈가 없거나 닫혔으면 멈추고, 담당자가 내가 아니면 경고한다.
- 번호 없는 브랜치면 이슈 섹션 없이 PR을 만든다. 그러면 이슈가 닫히지 않고 보드에서도 옮겨지지 않으므로, 연결할 이슈가 있으면 PR 사이드바의 Development에서 고른다.
- 머지는 Squash and Merge다. 리뷰어 1명 이상 승인과 CI 통과가 조건이고, 머지 후 기능 브랜치를 지운다.
- Squash 커밋의 제목은 PR 제목이 되고 본문은 비운다(레포 설정). 이유는 PR에서 보므로, 커밋 제목 끝의 `(#번호)`로 찾아간다. PR 제목도 커밋 메시지 규칙을 따르고, 올린 뒤 제목과 본문이 이번 작업과 맞는지 확인한다.
- 기능 브랜치의 커밋 본문은 선택이다. 대신 PR 본문의 "왜?"는 반드시 채운다.

## 검사 장치

| 시점       | 검사                                           |
| ---------- | ---------------------------------------------- |
| commit-msg | commitlint (type, 명사형 제목, 조사 붙여 쓰기) |
| pre-commit | lint-staged                                    |
| pre-push   | `pnpm typecheck`                               |
| PR         | GitHub Actions CI (`.github/workflows/ci.yml`) |

`--no-verify`로 훅을 건너뛰지 않는다. 훅이 실패하면 원인을 고친 뒤 다시 커밋한다.
