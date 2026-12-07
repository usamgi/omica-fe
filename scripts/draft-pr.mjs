import { execSync } from 'node:child_process';

/** diff 전체를 넘기면 호출이 길어집니다. 맥락이 끊기지 않는 선에서 자릅니다. */
const MAX_DIFF_BYTES = 120_000;
const TIMEOUT_MS = 180_000;

/**
 * 셸을 거쳐 실행합니다. Windows에서 npm으로 설치한 claude는 `claude.cmd`라서 셸 없이는 찾지 못합니다.
 * 셸에서 인자가 쪼개지지 않게 도구 목록은 쉼표로 잇습니다. 명령에 사용자 입력은 들어가지 않습니다.
 * `--setting-sources user`: 프로젝트 설정의 훅이 초안 실행에 끼어들면 초안 대신 훅에 대한 답이 출력됩니다.
 */
const CLAUDE_COMMAND =
  'claude -p --setting-sources user ' +
  '--disallowed-tools Bash,Edit,Write,Read,Glob,Grep,WebFetch,WebSearch,Task';

const INSTRUCTION = `아래는 PR로 올릴 변경이다. PR 제목과 "왜?"를 쓴다.

다음 두 블록만 출력한다. 인사말, 설명, 코드 펜스를 붙이지 않는다.

TITLE: <제목 한 줄>
WHY:
<왜 필요한 변경인지>

제목 규칙
- "타입(범위): 제목" 형식이다. 타입은 feat, fix, docs, refactor, style, chore, test 중 하나다. 앱만 바꿨으면 범위에 app, 웹만 바꿨으면 web을 쓰고, 둘 다거나 공통이면 범위를 빼고 "타입: 제목"으로 쓴다. 예: feat(app): 카메라 화면 추가
- 50자 이내로 쓰고 명사형으로 끝낸다. "-다"로 끝내지 않는다. 마침표를 찍지 않는다.
- 변경 전체를 대표하는 한 가지를 고른다. 브랜치 이름을 그대로 쓰지 않는다.

읽는 사람
- 이 코드를 처음 보는 동료가 읽는다.
- 쉬운 말로 쓴다. 한 문장에 한 가지만 말한다.
- 함수 이름, 옵션 이름, 파일 이름, 내부 용어는 꼭 필요할 때만 쓴다.
- 비유를 쓰지 않는다. 일어난 일을 그대로 적는다.

"왜?" 규칙
- 이 변경 전에 무엇이 불편했거나 안 됐는지를 한 문장에서 세 문장으로 적는다.
- 어떻게 고쳤는지는 적지 않는다. 그것은 본문의 커밋 목록이 말한다.
- diff에서 읽히지 않는 것을 지어내지 않는다.

문체
- "왜?"의 문장은 존댓말 "-습니다"체로 쓴다. 한 일은 "추가했습니다", "바꿨습니다"처럼 과거형으로 적는다.
- "-다", "-한다"로 끝내지 않는다.
- 문장 끝에 온점을 찍는다. 명사형으로 끝나는 항목에는 찍지 않는다.

한국어 표기 규칙
- 가운뎃점과 줄표를 쓰지 않는다. 쉼표, "와/과", 콜론으로 잇는다.
- 한 문장은 한 줄에 둔다. 폭을 맞추려고 문장을 접지 않는다.
- 영문, 백틱 코드, 숫자 뒤의 조사를 띄우지 않는다.
- 이모지를 쓰지 않는다.`;

function buildPrompt({ subjects, diff }) {
  const truncated =
    Buffer.byteLength(diff) > MAX_DIFF_BYTES
      ? `${diff.slice(0, MAX_DIFF_BYTES)}\n\n(diff가 길어 이후는 잘렸다)`
      : diff;

  return `${INSTRUCTION}

## 커밋

${subjects.map((subject) => `- ${subject}`).join('\n')}

## diff

\`\`\`diff
${truncated}
\`\`\``;
}

function parseDraft(output) {
  const match = output.match(/^TITLE:\s*(.+?)\s*\nWHY:\s*\n([\s\S]+)$/m);
  if (!match) return null;

  const [title, why] = match.slice(1).map((block) => block.trim());
  return title && why ? { title, why } : null;
}

/**
 * @returns `{ title, why }`. CLI가 없거나 실패하면 null
 */
export function draftPr({ subjects, diff }) {
  try {
    const output = execSync(CLAUDE_COMMAND, {
      input: buildPrompt({ subjects, diff }),
      encoding: 'utf8',
      timeout: TIMEOUT_MS,
      stdio: ['pipe', 'pipe', 'pipe'],
    });
    return parseDraft(output.trim());
  } catch (error) {
    const reason =
      error.code === 'ETIMEDOUT'
        ? `${TIMEOUT_MS / 1000}초 안에 답이 오지 않았습니다`
        : error.stderr?.toString().trim().split('\n')[0] ||
          'claude를 실행하지 못했습니다. Claude Code 설치와 로그인을 확인합니다';
    process.stderr.write(`[pr] 초안 실패: ${reason}\n`);
    return null;
  }
}
