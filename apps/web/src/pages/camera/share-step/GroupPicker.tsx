import type { ReactNode } from 'react';

import { CheckMarkIcon } from '@/pages/camera/icons/CheckMarkIcon';
import { StarIcon } from '@/pages/camera/icons/StarIcon';

import { GroupCard } from './GroupCard';
import type { GroupSections, ShareGroup } from './group-order';

interface GroupSectionProps {
  /** 묶음 제목. 없으면 제목 없이 목록만 그립니다. */
  label?: ReactNode;
  groups: ShareGroup[];
  selectedIds: ReadonlySet<string>;
  uploadedIds: readonly string[];
  onToggle: (groupId: string) => void;
}

function GroupSection({ label, groups, selectedIds, uploadedIds, onToggle }: GroupSectionProps) {
  if (groups.length === 0) return null;

  return (
    <section className="flex flex-col gap-4">
      {label ? (
        <h3 className="flex items-center gap-1 text-body-s-medium text-grey-500">{label}</h3>
      ) : null}
      <ul className="flex flex-col gap-2">
        {groups.map((group) => {
          const isUploaded = uploadedIds.includes(group.id);

          return (
            <li key={group.id}>
              <GroupCard
                group={group}
                isSelected={isUploaded || selectedIds.has(group.id)}
                isUploaded={isUploaded}
                onToggle={onToggle}
              />
            </li>
          );
        })}
      </ul>
    </section>
  );
}

interface SelectAllButtonProps {
  isSelected: boolean;
  isDisabled: boolean;
  onToggle: () => void;
}

function SelectAllButton({ isSelected, isDisabled, onToggle }: SelectAllButtonProps) {
  return (
    <button
      type="button"
      aria-pressed={isSelected}
      disabled={isDisabled}
      onClick={onToggle}
      className={`flex cursor-pointer items-center p-1 text-body-l-semibold disabled:cursor-default ${isSelected ? 'text-grey-800' : 'text-grey-400'}`}
    >
      <CheckMarkIcon className={`size-6 ${isSelected ? 'text-grey-700' : 'text-grey-300'}`} />
      전체 선택
    </button>
  );
}

const NO_GROUPS: readonly string[] = [];

interface GroupPickerProps {
  sections: GroupSections;
  /** 고른 그룹 id. 호출부가 소유합니다. `uploadedIds`는 넣지 않습니다. */
  selectedIds: ReadonlySet<string>;
  /**
   * @description 오늘 이미 올린 그룹 id. 골라진 채 잠깁니다.
   * @default []
   */
  uploadedIds?: readonly string[];
  /** 카드를 누르면 그 그룹 id로 불립니다. */
  onToggle: (groupId: string) => void;
  /** 전체 선택을 누르면 불립니다. 모두 골랐으면 모두 풀고, 아니면 모두 고르는 일은 호출부가 합니다. */
  onToggleAll: () => void;
}

/**
 * @description 공유할 그룹 목록. 제목줄의 전체 선택과 즐겨찾기, 다른 그룹 두 묶음
 *
 * @remarks
 * 상태를 내부에 두지 않는 제어 컴포넌트입니다. 묶음이 비면 그 묶음을 그리지 않고, 둘 다 비면 안내 문구를 보입니다. 즐겨찾기가 없으면 나눌 묶음이 없어 '다른 그룹' 제목 없이 목록만 보입니다.
 * @internal
 */
export function GroupPicker({
  sections,
  selectedIds,
  uploadedIds = NO_GROUPS,
  onToggle,
  onToggleAll,
}: GroupPickerProps) {
  const groupCount = sections.favorites.length + sections.others.length;
  const hasGroups = groupCount > 0;
  const selection = { selectedIds, uploadedIds, onToggle };
  const canSelect = uploadedIds.length < groupCount;
  const isAllSelected = hasGroups && selectedIds.size + uploadedIds.length === groupCount;

  return (
    <div className="flex flex-col gap-4 px-4">
      <div className="flex items-center justify-between">
        <h2 className="text-body-l-semibold font-medium text-grey-600">공유할 그룹 선택</h2>
        {hasGroups ? (
          <SelectAllButton
            isSelected={isAllSelected}
            isDisabled={!canSelect}
            onToggle={onToggleAll}
          />
        ) : null}
      </div>
      {hasGroups ? (
        <div className="flex flex-col gap-6">
          <GroupSection
            label={
              <>
                <StarIcon className="size-4 text-orange-400" />
                즐겨찾기
              </>
            }
            groups={sections.favorites}
            {...selection}
          />
          <GroupSection
            label={sections.favorites.length > 0 ? '다른 그룹' : undefined}
            groups={sections.others}
            {...selection}
          />
        </div>
      ) : (
        <p className="py-6 text-center text-body-s-medium text-grey-500">공유할 그룹이 없어요</p>
      )}
    </div>
  );
}
