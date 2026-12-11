import { getErrorMessage, isRetryableError } from '@/shared/api/error-message';
import { CameraIcon } from '@/shared/icons';
import { Button } from '@/shared/ui/button';

import { PencilIcon } from './icons/PencilIcon';
import type { Profile } from './profile-types';

interface ProfileInfoProps {
  profile: Profile;
  onEditAvatar: () => void;
  onEditNickname: () => void;
}

/** 프로필 화면 위쪽의 프로필 사진, 닉네임, 올린 사진 수입니다. */
export function ProfileInfo({ profile, onEditAvatar, onEditNickname }: ProfileInfoProps) {
  return (
    <section className="flex items-center gap-4 px-4 py-2">
      <button
        type="button"
        aria-label="프로필 사진 바꾸기"
        onClick={onEditAvatar}
        className="relative size-16 shrink-0"
      >
        {profile.avatarUrl ? (
          <img
            src={profile.avatarUrl}
            alt=""
            className="size-full rounded-full border-2 border-white object-cover"
          />
        ) : (
          // 시안의 Avatar Type=Initial, Size=64
          <span className="flex size-full items-center justify-center rounded-full border-2 border-white bg-red-100 text-heading-h2 text-salmon-600">
            {Array.from(profile.nickname)[0]}
          </span>
        )}
        <span className="absolute -right-0.5 -bottom-0.5 flex size-6 items-center justify-center rounded-full border border-grey-100 bg-white text-grey-1000">
          <CameraIcon className="size-4" />
        </span>
      </button>
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <h2 className="truncate text-title-name text-grey-900">{profile.nickname}</h2>
          <button
            type="button"
            aria-label="닉네임 바꾸기"
            onClick={onEditNickname}
            className="shrink-0 text-grey-900"
          >
            <PencilIcon />
          </button>
        </div>
        <p className="text-body-s-medium text-grey-400">
          지금까지 올린 사진 {profile.photoCount}장
        </p>
      </div>
    </section>
  );
}

interface ProfileInfoFallbackProps {
  /** 내 정보를 처음 읽는 중이면 `true` */
  isPending: boolean;
  /** 읽기에 실패한 에러. 문구와 다시 시도 버튼을 여기서 고릅니다. */
  error: unknown;
  onRetry: () => void;
}

/** 내 정보 자리에 그리는 읽는 중과 실패 안내입니다. 다시 해 볼 만한 실패일 때만 다시 시도 버튼을 그립니다. */
export function ProfileInfoFallback({ isPending, error, onRetry }: ProfileInfoFallbackProps) {
  if (isPending) {
    return (
      <section aria-busy className="flex items-center gap-4 px-4 py-2">
        <span className="size-16 shrink-0 rounded-full bg-grey-100" />
        <span className="sr-only">내 정보를 불러오는 중이에요</span>
      </section>
    );
  }

  return (
    <section role="alert" className="flex flex-col items-center gap-4 px-4 py-2 text-center">
      <div className="flex flex-col gap-1">
        <p className="text-body-l-semibold text-grey-900">내 정보를 불러오지 못했어요</p>
        <p className="text-body-s-medium text-grey-500">{getErrorMessage(error)}</p>
      </div>
      {isRetryableError(error) ? (
        <Button variant="outline" onClick={onRetry}>
          다시 시도
        </Button>
      ) : null}
    </section>
  );
}
