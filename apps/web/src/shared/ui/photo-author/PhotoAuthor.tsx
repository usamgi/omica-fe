import { Avatar } from '@/shared/ui/avatar';

interface PhotoAuthorProps {
  name: string;
  avatarUrl: string;
  /** 화면에 그대로 보이는 문구입니다. "2시간 전"처럼 호출부가 만들어 넘깁니다. */
  timeText: string;
}

/** 어두운 사진 위에 놓는 작성자 표시입니다. 글자가 흰색입니다. */
export function PhotoAuthor({ name, avatarUrl, timeText }: PhotoAuthorProps) {
  return (
    <div className="flex items-center gap-2">
      <Avatar name={name} src={avatarUrl} className="size-8 text-body-s-semibold" />
      <div className="flex items-center gap-2 whitespace-nowrap text-white">
        <span className="text-title-month">{name}</span>
        <span className="text-body-s-medium opacity-50">{timeText}</span>
      </div>
    </div>
  );
}
