import { MAX_NICKNAME_LENGTH } from '@/shared/lib/input-limits';
import { countCharacters } from '@/shared/lib/text-length';

/** 최대 글자 수까지 다 찼는지. 다 차면 글자 수를 강조합니다. */
export function isNicknameFull(value: string) {
  return countCharacters(value) === MAX_NICKNAME_LENGTH;
}

/** 비었거나 빈칸뿐이면, 또는 지금 닉네임과 같으면 저장할 수 없습니다. */
export function canSaveNickname(value: string, current: string) {
  return value.trim() !== '' && value !== current;
}
