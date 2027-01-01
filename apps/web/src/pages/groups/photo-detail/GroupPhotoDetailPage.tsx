import { useCallback, useEffect, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router';

import {
  blockText,
  DELETE_PHOTO_TEXT,
  PHOTO_DELETED_MESSAGE,
  REPORT_PHOTO_TEXT,
  REPORTED_MESSAGE,
} from '@/pages/groups/confirm-texts';
import { useBlockMember } from '@/services/blocks/use-block-member';
import { useSendPhotoReply } from '@/services/chat/use-send-photo-reply';
import { useDeleteRoomPhoto } from '@/services/photos/use-delete-room-photo';
import { usePhotoInteractionRealtime } from '@/services/photos/use-photo-interaction-realtime';
import { useReport } from '@/services/reports/use-report';
import { ApiError } from '@/shared/api/api-fetch';
import { getErrorMessage } from '@/shared/api/error-message';
import { useGoBack, useIsFirstScreen } from '@/shared/hooks/use-go-back';
import {
  screenTransitionDone,
  useTransitionNavigate,
} from '@/shared/hooks/use-transition-navigate';
import { EyeClosedIcon, EyeIcon } from '@/shared/icons';
import { toKstDayKey } from '@/shared/lib/date';
import { useStatusBarStyle } from '@/shared/lib/use-status-bar-style';
import { recentEmojiStorage } from '@/shared/stores/recent-emoji-storage';
import { Dialog, useConfirmDialog } from '@/shared/ui/dialog';
import { PageIndicator } from '@/shared/ui/page-indicator';
import { PhotoCarousel } from '@/shared/ui/photo-carousel';
import { useToast } from '@/shared/ui/toast';
import { TopBar } from '@/shared/ui/top-bar';

import { EmojiDock } from './EmojiDock';
import { EmojiPickerSheet } from './EmojiPickerSheet';
import { MAX_MY_STICKERS, type GroupPhoto, type StickerAuthor } from './group-photo';
import { GroupPhotoSlide } from './GroupPhotoSlide';
import { PhotoErrorState } from './PhotoErrorState';
import { PhotoInputBar } from './PhotoInputBar';
import { PhotoMenu, type PhotoAction } from './PhotoMenu';
import { PhotoToast } from './PhotoToast';
import { StickerBubble } from './StickerBubble';
import { StickerDragGhost } from './StickerDragGhost';
import {
  clientToPhoto,
  clientToPhotoPoint,
  findStickerAt,
  TAP_POINT,
  type PhotoPoint,
  type PhotoRect,
} from './sticker-placement';
import { StickerTrash } from './StickerTrash';
import { measureTrashNearness, type TrashNearness } from './trash-zone';
import { countMyStickers, usePhotoStickers } from './use-photo-stickers';
import { usePhotoToast } from './use-photo-toast';
import { useGroupPhotoData } from './use-group-photo-data';
import { useOffsetAboveInput } from './use-offset-above-input';
import { useStickerPress, type StickerDrag } from './use-sticker-press';
import { useVisiblePhotos } from './use-visible-photos';

/** 가려진 사진에서 이모티콘 줄, 한마디, 대화 보기, 숨기기를 누를 때의 안내 (ROM-04i) */
const LOCKED_MESSAGE = '내 사진을 올리면 반응과 채팅을 남길 수 있어요';
/** 지난 미션의 가려진 사진에서 누를 때의 안내. 지난 미션에는 사진을 올릴 수 없습니다 (ROM-04i2). */
const PAST_LOCKED_MESSAGE = '지난 미션이라 반응과 채팅을 남길 수 없어요';
/** 내 이모티콘이 5개인 사진에 또 붙이려 할 때 (ROM-04l1) */
const LIMIT_MESSAGE = '이모티콘은 한 사진에 5개까지 붙일 수 있어요';
const CROWDED_MESSAGE = '사진에 이모티콘을 붙일 자리가 없어요';

/** 더보기 시트에서 이모티콘을 탭하면 시트가 닫히고 이만큼(ms) 뒤에 붙습니다 (ROM-04e). */
const PICK_ATTACH_DELAY = 220;

/** 휴지통에 놓은 이모티콘이 줄어 사라지는 시간(ms). 다 사라지면 지우고 토스트를 띄웁니다 (ROM-04c). */
const REMOVE_DURATION = 280;

/** 휴지통에 가까운 정도와 휴지통 가운데의 화면 좌표. 근처에 오면 이모티콘이 가운데로 끌려간다 */
interface TrashState extends TrashNearness {
  center: PhotoPoint;
}

/** 끌기 전 휴지통 상태 */
const FAR_FROM_TRASH: TrashState = { progress: 0, isOver: false, center: { x: 0, y: 0 } };

/** 내 사진을 지우면 화면이 나가는 움직임으로 닫혔다가, 이만큼(ms) 뒤 잠긴 채로 다시 열립니다 (ROM-04r2). */
const REOPEN_DELAY = 350;

/** 사진 카드는 캐러셀 양옆 16px 안쪽에 3:4로 그려집니다. */
const CARD_SIDE_INSET = 16;

const SCREEN = 'no-overscroll flex min-h-full flex-col bg-grey-900 pt-[env(safe-area-inset-top)]';

/**
 * @description 그룹 사진 상세 화면 (ROM-04)
 *
 * @remarks
 * 주소(`/groups/:groupId/photos/:date/:photoId`)의 그룹과 날짜로 그날 올린 사진을 찾아 좌우로 넘겨 봅니다. 사진을 찾지 못하면 에러 안내(ROM-04s)를 보입니다.
 * 그룹의 그날 사진과 이모티콘은 서버에서 읽습니다(`useGroupPhotoData`). 읽는 동안은 빈 화면이고, 실패하면 에러 코드를 보입니다. 보는 동안 친구가 남긴 이모티콘과 답글 수는 실시간으로 반영합니다. 이모티콘을 붙이고 옮기고 떼면 서버에 저장하고, 저장하지 못하면 되돌린 뒤 사진 위 토스트로 알립니다. 한마디는 그룹 채팅에 이 사진의 답글로 보내고, 말풍선을 누르면 채팅에서 이 사진의 대화를 엽니다. 신고, 차단, 내 사진 지우기는 서버에 보내고, 성공하면 이 화면에서 바로 뺍니다. 실패하면 사진 위 토스트로 알립니다.
 * @name GroupPhotoDetailPage
 */
export function GroupPhotoDetailPage() {
  const navigate = useNavigate();
  const { groupId = '', date = '', photoId = '' } = useParams();
  const { data, isPending, error } = useGroupPhotoData(groupId, date);
  const startIndex = data?.photos.findIndex(({ id }) => id === photoId) ?? -1;
  // 한 번 연 뒤에는 주소의 사진이 서버 목록에서 빠져도(차단, 내 사진 내리기) 에러 안내로 바꾸지 않는다
  const [hasOpened, setHasOpened] = useState(false);
  if (startIndex >= 0 && !hasOpened) setHasOpened(true);
  const goBack = useGoBack(`/groups/${groupId}`);
  const isFirstScreen = useIsFirstScreen();
  useStatusBarStyle('light');
  const [today] = useState(() => toKstDayKey(Date.now()));

  if (isPending) {
    return (
      <main aria-busy className={SCREEN}>
        <TopBar mode="dark" onBack={goBack} />
      </main>
    );
  }

  // 연 뒤에 서버에서 사진이 모두 빠졌으면 볼 것이 없으므로 에러 안내로 바꾼다
  if (!data || data.photos.length === 0 || (startIndex < 0 && !hasOpened)) {
    return (
      <main className={SCREEN}>
        <TopBar mode="dark" onBack={goBack} />
        <PhotoErrorState code={error instanceof ApiError ? error.code : 'RESOURCE_NOT_FOUND'} />
      </main>
    );
  }

  return (
    <PhotoDetail
      roomId={groupId}
      date={date}
      groupName={data.groupName}
      photos={data.photos}
      me={data.me}
      startIndex={Math.max(startIndex, 0)}
      isPastMission={date < today}
      onBack={goBack}
      // 사진 상세를 닫고 카메라로 간다. 카메라에서 뒤로 가면 그룹 상세다
      onShoot={() => navigate('/camera', { replace: true, state: { isFirstScreen } })}
    />
  );
}

interface PhotoDetailProps {
  roomId: string;
  date: string;
  groupName: string;
  photos: GroupPhoto[];
  /** 내가 붙이는 이모티콘의 주인 */
  me: StickerAuthor;
  startIndex: number;
  /** 지난 미션에는 사진을 올릴 수 없어 가려진 사진이 끝까지 잠깁니다. 촬영하기 대신 지난 미션 안내를 보입니다. */
  isPastMission: boolean;
  onBack: () => void;
  onShoot: () => void;
}

function PhotoDetail({
  roomId,
  date,
  groupName,
  photos: initialPhotos,
  me,
  startIndex,
  isPastMission,
  onBack,
  onShoot,
}: PhotoDetailProps) {
  const lockedMessage = isPastMission ? PAST_LOCKED_MESSAGE : LOCKED_MESSAGE;
  const [index, setIndex] = useState(startIndex);
  // 숨기기는 사진을 넘겨도 유지된다 (ROM-04j)
  const [isHidden, setIsHidden] = useState(false);
  const [isPickerOpen, setIsPickerOpen] = useState(false);
  const [raisedInput, setRaisedInput] = useState<HTMLElement | null>(null);
  const isRaised = raisedInput !== null;
  // 키보드와 이모티콘 시트를 함께 열면 둘 사이가 빈다. 입력창이 키보드 위로 올라가면 시트를 내린다
  const raiseInput = useCallback((input: HTMLElement | null) => {
    setRaisedInput(input);
    if (input) setIsPickerOpen(false);
  }, []);
  const confirm = useConfirmDialog();
  const [photoMenuAnchor, setPhotoMenuAnchor] = useState<DOMRect | null>(null);
  // 내 사진을 지우면 화면이 나갔다가 다시 들어온다 (ROM-04r2)
  const [screenMotion, setScreenMotion] = useState<'exit' | 'enter' | null>(null);
  const { toast, show: showToast } = usePhotoToast();
  const showSyncError = (error: unknown) => showToast(getErrorMessage(error));
  // 지난 미션에 내가 안 올린 날이면 들어오자마자 반응과 채팅이 막혀 있다고 알린다
  const isPastLockedOnEnter = isPastMission && initialPhotos[startIndex].isLocked;
  // 화면 전환 중에 띄우면 iOS에서 토스트가 두 번 나타나므로 전환이 끝난 뒤 화면마다 한 번만 알린다
  const hasToldPastLockedRef = useRef(false);
  useEffect(() => {
    if (!isPastLockedOnEnter || hasToldPastLockedRef.current) return;
    let isActive = true;
    void screenTransitionDone().then(() => {
      if (!isActive || hasToldPastLockedRef.current) return;
      hasToldPastLockedRef.current = true;
      showToast(PAST_LOCKED_MESSAGE);
    });
    return () => {
      isActive = false;
    };
  }, [isPastLockedOnEnter, showToast]);
  const transitionNavigate = useTransitionNavigate();
  const { mutate: sendReply } = useSendPhotoReply(roomId);
  // 이전 화면으로 돌아갈 때는 그 화면 아래쪽 토스트로 알린다
  const showScreenToast = useToast();
  const { mutate: report } = useReport();
  const { mutate: blockMember } = useBlockMember();
  const { mutate: deleteRoomPhoto } = useDeleteRoomPhoto();
  const {
    photos: stickerPhotos,
    attach,
    move,
    remove,
    lastAttached,
  } = usePhotoStickers(roomId, initialPhotos, me, showSyncError);
  const {
    visiblePhotos: photos,
    deletePhoto,
    blockAuthor: blockPhotoAuthor,
  } = useVisiblePhotos(stickerPhotos);
  const [trash, setTrash] = useState(FAR_FROM_TRASH);
  // 휴지통에 놓아 줄어드는 중인 이모티콘
  const [removing, setRemoving] = useState<StickerDrag | null>(null);
  const carouselRef = useRef<HTMLDivElement>(null);
  const photosRef = useRef<HTMLDivElement>(null);
  const photoOffset = useOffsetAboveInput(photosRef, raisedInput);
  const captionRef = useRef<HTMLDivElement>(null);
  const trashRef = useRef<HTMLDivElement>(null);
  const pickTimerRef = useRef<ReturnType<typeof setTimeout>>(undefined);
  const removeTimerRef = useRef<ReturnType<typeof setTimeout>>(undefined);
  const reopenTimerRef = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(
    () => () => {
      clearTimeout(pickTimerRef.current);
      clearTimeout(removeTimerRef.current);
      clearTimeout(reopenTimerRef.current);
    },
    [],
  );
  // 보던 사진이 서버에서 빠져 목록이 짧아지면 남은 마지막(앞) 사진을 보인다
  const currentIndex = Math.min(index, photos.length - 1);
  const photo = photos[currentIndex];
  usePhotoInteractionRealtime(roomId, date, photo.isLocked);

  const toggleHidden = () => {
    if (photo.isLocked) {
      showToast(lockedMessage);
      return;
    }
    setIsHidden(!isHidden);
    showToast(isHidden ? '이모티콘이 다시 보여요' : '이모티콘을 숨겼어요');
  };

  const attachSticker = (emoji: string, point: PhotoPoint, isDropped = false) => {
    if (photo.isLocked) {
      showToast(lockedMessage);
      return;
    }
    const result = attach(photo.id, emoji, point, { isDropped, blocked: getCaptionRect() });
    if (result !== 'attached') {
      showToast(result === 'full' ? LIMIT_MESSAGE : CROWDED_MESSAGE);
      return;
    }
    recentEmojiStorage.record(emoji);
    const target = photo.isMine ? '나에게' : `${photo.authorName}님에게`;
    showToast(`${target} 반응을 보냈어요`, { emoji });
  };

  const sendMessage = (content: string, onFail: () => void) =>
    sendReply(
      { photoId: photo.id, content },
      {
        onSuccess: () => showToast('그룹 채팅에 보냈어요'),
        onError: (error) => {
          onFail();
          showSyncError(error);
        },
      },
    );

  const openChat = () => {
    if (photo.isLocked) showToast(lockedMessage);
    else transitionNavigate(`/groups/${roomId}/chat?photo=${photo.roomPhotoId}`);
  };

  // 이미 신고한 것을 다시 신고해도 같은 안내를 보인다
  const reportPhoto = (photoId: string) =>
    report(
      { targetType: 'PHOTO', roomId, targetId: photoId },
      { onSuccess: () => showToast(REPORTED_MESSAGE), onError: showSyncError },
    );

  // 내 사진은 지우고, 남의 사진은 신고하거나 올린 사람을 차단한다. 모두 확인 팝업을 먼저 띄운다 (ROM-04r1, 04t)
  const selectPhotoMenu = (action: PhotoAction) => {
    setPhotoMenuAnchor(null);
    const target = photo;
    if (action === 'delete') {
      confirm.open({ ...DELETE_PHOTO_TEXT, onConfirm: () => deleteMyPhoto(target.id) });
    } else if (action === 'report') {
      confirm.open({ ...REPORT_PHOTO_TEXT, onConfirm: () => reportPhoto(target.id) });
    } else {
      confirm.open({
        ...blockText(target.authorName),
        onConfirm: () => blockPerson(target.authorId, target.authorName),
      });
    }
  };

  // 볼 사진이 남지 않으면 목록을 비우지 않고 들어왔던 화면으로 돌아가, 그 화면 아래쪽에 알린다 (ROM-04t3)
  const leaveWith = (message: string) => {
    onBack();
    showScreenToast(message);
  };

  // 빠진 사진 자리에는 다음 사진이, 마지막이었으면 이전 사진이 온다 (ROM-04t3)
  const showRemaining = (remaining: number, message: string) => {
    setIndex(Math.min(currentIndex, remaining - 1));
    showToast(message);
  };

  // 이 그룹에서만 지운다. 화면이 나가는 움직임으로 닫히고 잠긴 채로 다시 열린다 (ROM-04r2, 04r3)
  const deleteMyPhoto = (photoId: string) =>
    deleteRoomPhoto(
      { roomId, photoId },
      { onSuccess: () => playDeleteMotion(photoId), onError: showSyncError },
    );

  const playDeleteMotion = (photoId: string) => {
    const remaining = photos.length - 1;
    setScreenMotion('exit');
    reopenTimerRef.current = setTimeout(() => {
      if (remaining === 0) {
        leaveWith(PHOTO_DELETED_MESSAGE);
        return;
      }
      deletePhoto(photoId);
      showRemaining(remaining, PHOTO_DELETED_MESSAGE);
      setScreenMotion('enter');
    }, REOPEN_DELAY);
  };

  // 그 사람의 사진과 이모티콘을 모두 이 화면에서 뺀다 (ROM-04t3)
  const blockPerson = (memberId: string, name: string) =>
    blockMember(memberId, {
      onSuccess: () => {
        const message = `${name}님을 차단했어요`;
        const kept = photos.filter((item) => item.authorId !== memberId);
        if (kept.length === 0) {
          leaveWith(message);
          return;
        }
        blockPhotoAuthor(memberId);
        // 앞쪽 사진이 빠져도 보던 사진에 머문다
        const keptBefore = photos
          .slice(0, currentIndex)
          .filter((item) => item.authorId !== memberId);
        setIndex(Math.min(keptBefore.length, kept.length - 1));
        showToast(message);
      },
      onError: showSyncError,
    });

  /** 화면에 그려진 사진 카드의 자리 */
  const getCardRect = () => {
    const wrapper = carouselRef.current?.getBoundingClientRect();
    if (!wrapper) return null;
    const width = wrapper.width - CARD_SIDE_INSET * 2;
    return {
      left: wrapper.left + CARD_SIDE_INSET,
      top: wrapper.top,
      width,
      height: (width * 4) / 3,
    };
  };

  /** 지금 사진의 한마디 칩 자리(시안 px). 한마디가 없으면 `null` */
  const getCaptionRect = (): PhotoRect | null => {
    const caption = captionRef.current?.getBoundingClientRect();
    const card = getCardRect();
    if (!caption || !card) return null;
    const topLeft = clientToPhoto({ x: caption.left, y: caption.top }, card);
    const bottomRight = clientToPhoto({ x: caption.right, y: caption.bottom }, card);
    return { left: topLeft.x, top: topLeft.y, right: bottomRight.x, bottom: bottomRight.y };
  };

  /** 사진 카드 밖에 놓으면 아무 일도 없다. 카드 위에 놓았으면 `true` */
  const dropSticker = (emoji: string, client: PhotoPoint) => {
    const card = getCardRect();
    if (!card) return false;
    const point = clientToPhotoPoint(client, card);
    if (!point) return false;
    attachSticker(emoji, point, true);
    return true;
  };

  const measureTrash = (point: PhotoPoint): TrashState => {
    const rect = trashRef.current?.getBoundingClientRect();
    if (!rect) return FAR_FROM_TRASH;
    const center = { x: rect.left, y: rect.top };
    return { ...measureTrashNearness(point, center), center };
  };

  // 휴지통에 놓으면 줄어 사라진 뒤 지우고, 다른 곳에 놓으면 그 자리로 옮긴다 (ROM-04c)
  const dropOwnSticker = (drag: StickerDrag) => {
    setTrash(FAR_FROM_TRASH);
    const dropped = measureTrash(drag.point);
    if (dropped.isOver) {
      // 휴지통 가운데로 빨려 들어가며 사라진다
      setRemoving({ ...drag, point: dropped.center });
      removeTimerRef.current = setTimeout(() => {
        remove(drag.photoId, drag.sticker.id);
        setRemoving(null);
        showToast('이모티콘을 지웠어요');
      }, REMOVE_DURATION);
      return;
    }
    const card = getCardRect();
    if (card)
      move(drag.photoId, drag.sticker.id, clientToPhoto(drag.point, card), getCaptionRect());
  };

  const stickerPress = useStickerPress({
    areaRef: carouselRef,
    findSticker: (point) => {
      const card = getCardRect();
      return card && findStickerAt(point, photo.stickers, card);
    },
    onDragMove: (point) => setTrash(measureTrash(point)),
    onDrop: dropOwnSticker,
  });
  const lifted = stickerPress.drag ?? removing;

  // 다 찼으면 시트를 열지 않고 한도를 알린다 (ROM-04l)
  const openPicker = () => {
    if (photo.isLocked) showToast(lockedMessage);
    else if (countMyStickers(photo.stickers) >= MAX_MY_STICKERS) showToast(LIMIT_MESSAGE);
    else setIsPickerOpen(true);
  };

  const pickFromSheet = (emoji: string) => {
    setIsPickerOpen(false);
    pickTimerRef.current = setTimeout(() => attachSticker(emoji, TAP_POINT), PICK_ATTACH_DELAY);
  };

  // 사진 밖에 놓으면 시트가 다시 올라온다
  const dropFromSheet = (emoji: string, client: PhotoPoint) => {
    if (dropSticker(emoji, client)) setIsPickerOpen(false);
  };

  return (
    <main
      className={`${SCREEN} gap-4 pb-[max(2.875rem,env(safe-area-inset-bottom))] motion-reduce:animate-none ${
        screenMotion ? SCREEN_MOTION[screenMotion] : ''
      }`}
      // 다 들어오면 움직임을 지운다. 남겨 두면 화면이 시트(fixed)의 기준이 되어 시트 자리가 어긋난다
      onAnimationEnd={(event) => {
        if (event.target === event.currentTarget && screenMotion === 'enter') setScreenMotion(null);
      }}
    >
      <TopBar
        mode="dark"
        onBack={onBack}
        title={groupName}
        action={{
          icon: <HideIcon isHidden={isHidden} />,
          label: isHidden ? '이모티콘 보이기' : '이모티콘 숨기기',
          onClick: toggleHidden,
        }}
      />
      {/* 남는 높이를 채워 이모티콘 줄과 입력 줄을 화면 아래로 붙인다 */}
      <div className="flex-1">
        <div
          ref={photosRef}
          style={{ translate: photoOffset ? `0 ${photoOffset}px` : undefined }}
          className="flex flex-col gap-4 transition-[translate] duration-250 ease-screen"
        >
          <div ref={carouselRef} className="relative">
            <PhotoCarousel
              items={photos}
              getKey={({ id }) => id}
              index={currentIndex}
              onIndexChange={setIndex}
              renderSlide={(item) => (
                <GroupPhotoSlide
                  photo={item}
                  captionRef={item.id === photo.id ? captionRef : undefined}
                  isHidden={isHidden}
                  attached={lastAttached}
                  interaction={{
                    press: stickerPress.press,
                    isPressShown: stickerPress.isPressShown,
                    isBubbleShown: stickerPress.isBubbleShown,
                    liftedStickerId: lifted?.sticker.id ?? null,
                    onPointerDown: stickerPress.startPress,
                  }}
                  onMore={(button) => setPhotoMenuAnchor(button.getBoundingClientRect())}
                  isPastMission={isPastMission}
                  onShoot={onShoot}
                />
              )}
            />
            <PhotoToast {...toast} />
          </div>
          <PageIndicator count={photos.length} current={currentIndex} />
        </div>
      </div>
      {/* 이모티콘 줄과 입력 줄은 더보기 시트와 막보다 위에 뜬다. */}
      {/* 이 묶음이 더보기 시트의 아래 줄을 덮으므로, 빈 자리는 누르기를 시트로 넘기고 이모티콘 줄과 입력 줄만 받는다 */}
      <div className="pointer-events-none relative z-60 px-4">
        {/* 내 이모티콘을 끄는 동안은 휴지통이 잘 보이게 흐려진다 (ROM-04c) */}
        <div
          className={`flex flex-col gap-4 transition-opacity duration-200 ${stickerPress.drag ? 'opacity-25' : ''}`}
        >
          {/* 키보드 위에서 한마디를 쓰는 동안은 이모티콘 줄이 사라진다 (ROM-04f) */}
          <div
            inert={isRaised}
            className={`transition-opacity duration-200 ${isRaised ? 'opacity-0' : ''}`}
          >
            <EmojiDock
              isLocked={photo.isLocked}
              isHidden={isHidden}
              isCountHidden={isPickerOpen}
              myStickerCount={Math.min(countMyStickers(photo.stickers), MAX_MY_STICKERS)}
              onTap={(emoji) => attachSticker(emoji, TAP_POINT)}
              onDrop={dropSticker}
              onMore={openPicker}
            />
          </div>
          <div className="pointer-events-auto">
            <PhotoInputBar
              onLockedTap={photo.isLocked ? () => showToast(lockedMessage) : undefined}
              onChat={openChat}
              onSend={sendMessage}
              onRaisedChange={raiseInput}
            />
          </div>
        </div>
        {stickerPress.drag ? <StickerTrash ref={trashRef} nearness={trash} /> : null}
      </div>
      <StickerBubble press={stickerPress.press} isShown={stickerPress.isBubbleShown} />
      {lifted ? (
        <StickerDragGhost
          sticker={lifted.sticker}
          point={stickerPress.drag && trash.isOver ? trash.center : lifted.point}
          isSnapped={trash.isOver || !stickerPress.drag}
          isRemoving={!stickerPress.drag}
        />
      ) : null}
      {photoMenuAnchor ? (
        <PhotoMenu
          isMine={photo.isMine}
          anchor={photoMenuAnchor}
          onClose={() => setPhotoMenuAnchor(null)}
          onSelect={selectPhotoMenu}
        />
      ) : null}
      {/* 이모티콘 줄과 입력 줄보다 위에 막과 팝업을 띄운다 */}
      <div className="relative z-60">
        <Dialog {...confirm.dialogProps} />
      </div>
      <EmojiPickerSheet
        isOpen={isPickerOpen}
        onClose={() => setIsPickerOpen(false)}
        onPick={pickFromSheet}
        onDrop={dropFromSheet}
      />
    </main>
  );
}

const SCREEN_MOTION = { exit: 'animate-screen-exit', enter: 'animate-screen-enter' };

/** 숨기기 버튼 아이콘. 켜면 0.2초 동안 감긴 눈(아이콘 자체가 50% 투명)으로 바뀝니다. */
function HideIcon({ isHidden }: { isHidden: boolean }) {
  const fade = 'absolute inset-0 transition-opacity duration-200';
  return (
    <span className="relative block size-6">
      <span className={`${fade} ${isHidden ? 'opacity-0' : ''}`}>
        <EyeIcon />
      </span>
      <span className={`${fade} text-grey-600 ${isHidden ? '' : 'opacity-0'}`}>
        <EyeClosedIcon />
      </span>
    </span>
  );
}
