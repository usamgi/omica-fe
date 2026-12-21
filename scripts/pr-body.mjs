import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';

export const DEFAULT_BASE = 'develop';
export const REMOTE = 'origin';
export const BODY_PATH = '.pr-body.md';
export const TITLE_PLACEHOLDER = '<제목을 적는다. 커밋 제목처럼 명사형으로 끝낸다>';
/** 이 문자열이 본문에 그대로 남아 있으면 그 절을 아직 아무도 채우지 않은 것입니다. */
export const WHY_PLACEHOLDER = `<!--
이 변경이 왜 필요한지 적는다. 무엇이 불편했거나 없었는지를 한두 문장으로 쓴다.
-->`;

/** 읽는 사람이 핵심부터 보도록 이 순서로 묶습니다. */
const TYPE_LABELS = [
  ['feat', '기능'],
  ['fix', '수정'],
  ['refactor', '리팩터'],
  ['test', '테스트'],
  ['docs', '문서'],
  ['chore', '설정'],
  ['style', '포맷'],
];
/** 기본 1MB로는 diff 전체를 받다가 ENOBUFS로 끝납니다. */
const GIT_MAX_BUFFER = 64 * 1024 * 1024;

export function git(args) {
  return execFileSync('git', args, {
    encoding: 'utf8',
    stdio: ['ignore', 'pipe', 'ignore'],
    maxBuffer: GIT_MAX_BUFFER,
  }).trim();
}

function findBase(baseBranch) {
  for (const ref of [`${REMOTE}/${baseBranch}`, baseBranch]) {
    try {
      return git(['merge-base', 'HEAD', ref]);
    } catch {
      continue;
    }
  }
  return null;
}

function labelSubject(subject) {
  const match = subject.match(/^([a-z]+)(?:\([a-z]+\))?!?:\s*(.+)$/);
  const index = match ? TYPE_LABELS.findIndex(([type]) => type === match[1]) : -1;
  if (index === -1) return { order: TYPE_LABELS.length, label: '그 밖', text: subject };
  return { order: index, label: TYPE_LABELS[index][1], text: match[2] };
}

function taskGroups(subjects) {
  const groups = new Map();
  for (const item of subjects.map(labelSubject).sort((a, b) => a.order - b.order)) {
    if (!groups.has(item.label)) groups.set(item.label, []);
    groups.get(item.label).push(item.text);
  }
  return [...groups]
    .map(([label, texts]) => `**${label}**\n\n${texts.map((text) => `- ${text}`).join('\n')}`)
    .join('\n\n');
}

/** 본문 끝에 붙는 표시. 다른 브랜치에서 만든 본문을 올리지 않으려고 브랜치 이름을 적어 둡니다. */
const branchMarker = (branch) => `<!-- pr-body: ${branch} -->`;

/**
 * 브랜치 이름 앞쪽의 이슈 번호를 읽습니다. `feat/5-login`과 `gh issue develop`이 만든 `5-로그인` 모두 5입니다.
 * @returns 번호가 없으면 null
 */
export function issueFromBranch(branch) {
  const match = branch.match(/^(?:[a-z]+\/)?(\d+)(?:-|$)/);
  return match ? Number(match[1]) : null;
}

function issueSection(issue) {
  if (issue === null) return '';
  return `## 🔗 이슈

Closes #${issue}

`;
}

/**
 * @returns 만들 수 없으면 사유를 담은 `{ reason }`
 */
export function buildPr(baseBranch = DEFAULT_BASE) {
  const base = findBase(baseBranch);
  if (!base) return { reason: `${baseBranch}를 찾을 수 없다` };

  const branch = git(['rev-parse', '--abbrev-ref', 'HEAD']);
  if (branch === baseBranch) return { reason: `${baseBranch}에서는 PR을 만들지 않는다` };

  const subjects = git(['log', '--reverse', '--no-merges', '--format=%s', `${base}..HEAD`])
    .split('\n')
    .filter(Boolean);
  if (subjects.length === 0) return { reason: `${baseBranch} 이후 커밋이 없다` };

  const diff = git(['diff', `${base}..HEAD`]);
  const issue = issueFromBranch(branch);
  const body = `# ${TITLE_PLACEHOLDER}

${issueSection(issue)}## 📝 작업 내용

${taskGroups(subjects)}

## ❔ 왜?

${WHY_PLACEHOLDER}

## ✔️ 확인

- [ ] \`pnpm typecheck\`, \`pnpm lint\`, \`pnpm test\` 통과
- [ ] 머지할 브랜치가 develop인지 확인

### 🧪 직접 확인한 플랫폼

<!-- 실제로 띄워 본 곳만 체크한다. Android, iOS는 Expo Go나 기기 빌드로 확인한다 -->

- [ ] Web
- [ ] Android
- [ ] iOS

### 🔍 UI 검증

<!-- 화면을 바꾼 PR만 채우고, 아니면 섹션째 지운다 -->

- [ ] Figma 시안과 일치
- [ ] Safe Area, 상태 표시줄, 상단·하단 영역 겹침
- [ ] 작은 화면(iPhone mini, SE)과 큰 화면에서 레이아웃
- [ ] 키보드가 올라올 때 레이아웃

${branchMarker(branch)}
`;

  return {
    title: subjects.length === 1 ? subjects[0] : null,
    body,
    branch,
    issue,
    subjects,
    diff,
  };
}

/** 치환 문자열의 `$`가 특수 패턴으로 읽히지 않도록 함수로 넘깁니다. */
export function fillPlaceholder(body, placeholder, text) {
  return body.replace(placeholder, () => text);
}

export function readTitleFromBody(body) {
  const match = body.split('\n')[0].match(/^#\s+(.+)$/);
  if (!match) return null;
  const title = match[1].trim();
  return title === TITLE_PLACEHOLDER ? null : title;
}

export function toDescription(body) {
  const lines = body.split('\n');
  const withoutTitle = /^#\s+/.test(lines[0]) ? lines.slice(1).join('\n') : body;
  return withoutTitle.replace(/^\n+/, '').replace(/\n*<!-- pr-body: .* -->\n*$/, '\n');
}

export function readExistingBody(branch) {
  try {
    const body = readFileSync(BODY_PATH, 'utf8').replace(/\r\n/g, '\n');
    return body.includes(branchMarker(branch)) ? body : null;
  } catch {
    return null;
  }
}

export function writeBody(body) {
  writeFileSync(BODY_PATH, body);
}
