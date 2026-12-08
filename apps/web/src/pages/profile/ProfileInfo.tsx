import { CameraIcon } from '@/shared/icons';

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
        <img
          src={profile.avatarUrl}
          alt=""
          className="size-full rounded-full border-2 border-white object-cover"
        />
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
