import { useId } from 'react';

import { useNotificationSettings } from '@/services/members/use-notification-settings';
import { useUpdateNotificationSettings } from '@/services/members/use-update-notification-settings';
import { ListCard } from '@/shared/ui/list-card';
import { QueryFallback } from '@/shared/ui/query-fallback';

import { Switch } from './Switch';

/**
 * @description 설정의 알림 블럭. 알림을 받을지 서버에서 읽고 바꿉니다.
 *
 * @remarks 서버 값을 읽기 전에는 켜짐과 꺼짐을 알 수 없어 스위치를 그리지 않습니다.
 */
export function NotificationCard() {
  const { data, error, refetch } = useNotificationSettings();
  const update = useUpdateNotificationSettings();
  const labelId = useId();
  const descriptionId = useId();

  return (
    <ListCard title="알림">
      {!data && error ? (
        <li>
          <QueryFallback subject="알림 설정" isPending={false} error={error} onRetry={refetch} />
        </li>
      ) : (
        <li className="flex items-center gap-3 p-4">
          <div className="min-w-0 flex-1">
            <p id={labelId} className="text-body-l-semibold text-grey-900">
              푸시 알림 받기
            </p>
            <p id={descriptionId} className="text-caption-m-regular text-grey-400">
              오늘의 단어 도착 · 친구 소식을 알려줘요
            </p>
          </div>
          {data ? (
            <Switch
              isOn={data.pushEnabled}
              onChange={(isOn) => update.mutate(isOn)}
              labelId={labelId}
              descriptionId={descriptionId}
            />
          ) : null}
        </li>
      )}
    </ListCard>
  );
}
