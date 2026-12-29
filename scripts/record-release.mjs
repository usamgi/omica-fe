#!/usr/bin/env node

import { execSync, spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { parseArgs } from 'node:util';

const MOBILE_DIR = new URL('../apps/mobile/', import.meta.url);
const PLATFORM_LABELS = { ios: 'iOS', android: 'Android' };
/** 개발 클라이언트 빌드는 팀에 나눠 주는 것이 아니라 기록하지 않습니다. */
const PROFILE_LABELS = { staging: '팀 테스트', preview: '팀 테스트', production: '출시용' };

function fail(message) {
  process.stderr.write(`[record] ${message}\n`);
  process.exit(1);
}

function readOptions() {
  try {
    const { values } = parseArgs({
      options: {
        platform: { type: 'string', short: 'p', default: 'all' },
        message: { type: 'string', short: 'm' },
        'dry-run': { type: 'boolean', default: false },
      },
    });
    if (!['ios', 'android', 'all'].includes(values.platform)) {
      fail('-p 뒤에는 ios나 android를 적는다');
    }
    return { ...values, isDryRun: values['dry-run'] };
  } catch (error) {
    return fail(error.message);
  }
}

function gh(args, input) {
  const result = spawnSync('gh', args, {
    encoding: 'utf8',
    input,
    stdio: ['pipe', 'pipe', 'inherit'],
  });
  if (result.error) fail('gh를 찾을 수 없다. brew install gh 뒤 gh auth login을 한다');
  if (result.status !== 0) fail(`gh ${args[0]} ${args[1]} 실패. 위 메시지를 확인한다`);
  return result.stdout.trim();
}

function findLatestBuild(platform) {
  let output;
  try {
    output = execSync(
      `npx eas-cli@latest build:list -p ${platform} --status finished --limit 20 --json --non-interactive`,
      { cwd: MOBILE_DIR, encoding: 'utf8', stdio: ['ignore', 'pipe', 'inherit'] },
    );
  } catch {
    return fail('EAS 빌드 목록을 읽지 못했다. pnpm mobile:eas login을 했는지 확인한다');
  }
  const build = JSON.parse(output).find(({ buildProfile }) => buildProfile in PROFILE_LABELS);
  return build ?? fail('기록할 빌드가 없다. 빌드가 끝났는지 확인한다');
}

/** Android 팀 테스트 빌드는 빌드 번호가 늘 같아서, 태그는 빌드를 시작한 한국 시각으로 가릅니다. */
function toKstStamp(iso) {
  const [date, time] = new Date(iso).toLocaleString('sv-SE', { timeZone: 'Asia/Seoul' }).split(' ');
  return { date, time: time.slice(0, 5) };
}

function describe(build) {
  const platform = build.platform.toLowerCase();
  const { buildProfile: profile, appVersion, appBuildVersion, gitCommitHash } = build;
  const { date, time } = toKstStamp(build.createdAt);
  const eas = JSON.parse(readFileSync(new URL('eas.json', MOBILE_DIR), 'utf8'));
  const prefix = `${platform}-${profile}-`;

  return {
    prefix,
    tag: `${prefix}${date.replaceAll('-', '')}-${time.replace(':', '')}`,
    title: `${PLATFORM_LABELS[platform]} ${PROFILE_LABELS[profile]} ${appVersion} (${appBuildVersion})`,
    commit: gitCommitHash,
    isProduction: profile === 'production',
    facts: [
      `- 프로필: \`${profile}\``,
      `- 띄우는 웹: ${eas.build[profile].env.EXPO_PUBLIC_WEB_URL}`,
      `- 빌드 시각: ${date} ${time}`,
      `- 커밋: ${gitCommitHash}`,
    ].join('\n'),
  };
}

const { platform, message, isDryRun } = readOptions();
const build = findLatestBuild(platform);
const { prefix, tag, title, commit, isProduction, facts } = describe(build);

const tags = JSON.parse(gh(['release', 'list', '--limit', '200', '--json', 'tagName'])).map(
  ({ tagName }) => tagName,
);
if (tags.includes(tag)) fail(`이미 기록한 빌드다: ${tag}`);

const summary = message ?? build.message;
if (!summary) fail(`${title}의 설명이 없다. -m "무엇이 바뀌었는지"를 붙인다`);

const previousTag = tags
  .filter((name) => name.startsWith(prefix) && name < tag)
  .sort()
  .at(-1);
const args = [
  ...['release', 'create', tag, '--target', commit, '--title', title, '--notes-file', '-'],
  // 앞 기록이 없으면 GitHub가 첫 커밋부터 모든 PR을 적는다
  ...(previousTag ? ['--generate-notes', '--notes-start-tag', previousTag] : []),
  ...(isProduction ? [] : ['--prerelease']),
];
const notes = `${summary}\n\n${facts}\n`;

process.stderr.write(`[record] ${title}\n[record] 태그: ${tag}\n\n${notes}\n`);
if (isDryRun) {
  process.stderr.write(`[record] 앞 기록: ${previousTag ?? '없음'}\n`);
  process.stderr.write('[record] --dry-run이라 Release를 만들지 않는다\n');
  process.exit(0);
}
process.stderr.write(`[record] 기록했다: ${gh(args, notes)}\n`);
