import {
  APP_SESSION_EVENT,
  APP_SESSION_USER_AGENT,
  type AppSessionEvent,
  type AppSessionRequest,
} from '@mission/shared';

/** 앱이 재발급을 기다리는 상한(10초)보다 길어야, 앱이 받은 새 토큰을 놓치지 않습니다. */
const APP_REPLY_TIMEOUT_MS = 15_000;

let requestCount = 0;
let cancelPending: (() => void) | null = null;

/** 리프레시 토큰을 보안 저장소에 두는 앱 안인지. 브라우저와 이 기능이 없는 이전 앱에서는 `false`입니다. */
export function hasAppSession() {
  return navigator.userAgent.includes(APP_SESSION_USER_AGENT);
}

function postSessionRequest(request: AppSessionRequest) {
  window.ReactNativeWebView?.postMessage(JSON.stringify(request));
}

/** 페이지를 새로 열어도 앞 페이지의 요청과 겹치지 않는 값 */
function nextSession() {
  requestCount += 1;
  return `${Date.now()}-${requestCount}`;
}

/** 앱의 답을 기다립니다. 답이 없거나 그사이 로그인이 바뀌면 `null`입니다. */
function waitForReply(session: string) {
  return new Promise<AppSessionEvent | null>((resolve) => {
    const finish = (event: AppSessionEvent | null) => {
      window.removeEventListener(APP_SESSION_EVENT, handleEvent);
      clearTimeout(timer);
      cancelPending = null;
      resolve(event);
    };
    const handleEvent = (event: Event) => {
      const { detail } = event as CustomEvent<AppSessionEvent>;
      if (detail.session === session) finish(detail);
    };
    const timer = setTimeout(() => finish(null), APP_REPLY_TIMEOUT_MS);

    window.addEventListener(APP_SESSION_EVENT, handleEvent);
    cancelPending = () => finish(null);
  });
}

/** 새로 로그인해 받은 리프레시 토큰을 앱에 맡깁니다. 기다리던 재발급은 지난 로그인의 것이라 버립니다. */
export function saveAppSession(refreshToken: string) {
  cancelPending?.();
  postSessionRequest({ type: 'session-save', session: nextSession(), refreshToken });
}

/** 웹에 있던 리프레시 토큰을 앱으로 옮깁니다. 앱이 저장했다고 답해야 `true`입니다. 한 번에 하나만 부릅니다. */
export async function moveToAppSession(refreshToken: string) {
  const session = nextSession();
  const reply = waitForReply(session);
  postSessionRequest({ type: 'session-save', session, refreshToken });
  return (await reply)?.type === 'saved';
}

/** 앱에서 새 액세스 토큰을 받습니다. 한 번에 하나만 부릅니다. */
export function renewAppSession() {
  const session = nextSession();
  const reply = waitForReply(session);
  postSessionRequest({ type: 'session-renew', session });
  return reply;
}

/** 앱이 맡은 리프레시 토큰을 지우고 서버의 로그인을 끊게 합니다. 기다리던 재발급은 버립니다. */
export function endAppSession() {
  cancelPending?.();
  postSessionRequest({ type: 'session-end' });
}
