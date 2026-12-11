import { useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router';

import { EyeClosedIcon, EyeIcon } from '@/shared/icons';
import { Dialog } from '@/shared/ui/dialog';
import { PageIndicator } from '@/shared/ui/page-indicator';
import { PhotoCarousel } from '@/shared/ui/photo-carousel';
import { TopBar } from '@/shared/ui/top-bar';

import type { CommentAction } from './CommentMenu';
import { CommentSheet } from './CommentSheet';
import { EmojiDock } from './EmojiDock';
import { EmojiPickerSheet } from './EmojiPickerSheet';
import {
  MAX_MY_STICKERS,
  type GroupPhoto,
  type PhotoComment,
  type StickerAuthor,
} from './group-photo';
import { GroupPhotoSlide } from './GroupPhotoSlide';
import { getMockGroupPhotos } from './mock/group-photos';
import { PhotoErrorState } from './PhotoErrorState';
import { PhotoInputBar } from './PhotoInputBar';
import { PhotoToast } from './PhotoToast';
import { StickerBubble } from './StickerBubble';
import { StickerDragGhost } from './StickerDragGhost';
import { clientToPhoto, clientToPhotoPoint, TAP_POINT, type PhotoPoint } from './sticker-placement';
import { StickerTrash } from './StickerTrash';
import { measureTrashNearness, type TrashNearness } from './trash-zone';
import { usePhotoComments } from './use-photo-comments';
import { countMyStickers, usePhotoStickers } from './use-photo-stickers';
import { usePhotoToast } from './use-photo-toast';
import { useStickerPress, type StickerDrag } from './use-sticker-press';

/** 사진 메뉴가 아직 없어서 띄우는 안내입니다. */
const NOT_READY_MESSAGE = '아직 준비 중이에요';
/** 가려진 사진에서 한마디·댓글·숨기기를 누를 때의 안내 (ROM-04k) */
const LOCKED_MESSAGE = '내 사진을 올리면 반응·한마디를 남길 수 있어요';
/** 가려진 사진에서 이모티콘 줄을 누를 때의 안내 (ROM-04k) */
const LOCKED_REACTION_MESSAGE = '내 사진을 올리면 반응을 남길 수 있어요';
/** 내 이모티콘이 5개인 사진에 또 붙이려 할 때 (ROM-04l1) */
const LIMIT_MESSAGE = '이모티콘은 한 사진에 5개까지 붙일 수 있어요';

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

/** 남의 댓글 메뉴에서 신고나 차단을 고르면 뜨는 확인 팝업 (ROM-04u1, 04u3) */
interface CommentConfirm {
  action: Exclude<CommentAction, 'delete'>;
  comment: PhotoComment;
}

/** 사진 카드는 캐러셀 양옆 16px 안쪽에 3:4로 그려집니다. */
const CARD_SIDE_INSET = 16;

const SCREEN = 'flex min-h-full flex-col bg-grey-900 pt-[env(safe-area-inset-top)]';

/**
 * @description 그룹 사진 상세 화면 (ROM-04)
 *
 * @remarks
 * 주소(`/groups/:groupId/photos/:date/:photoId`)의 그룹과 날짜로 그날 올린 사진을 찾아 좌우로 넘겨 봅니다. 사진을 찾지 못하면 에러 안내(ROM-04s)를 보입니다.
 * 그룹 API가 없어서 `mock/group-photos.ts`를 씁니다. 사진 메뉴는 하위 이슈에서 붙이고, 그전에는 준비 중 토스트를 띄웁니다.
 * @name GroupPhotoDetailPage
 */
export function GroupPhotoDetailPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { groupId = '', date = '', photoId = '' } = useParams();
  const data = getMockGroupPhotos(groupId, date);
  const startIndex = data?.photos.findIndex(({ id }) => id === photoId) ?? -1;
  // 앞 화면이 있으면 돌아가고, 주소로 바로 들어왔으면 그룹 상세로 바꿔 끼운다
  const goBack = () =>
    location.key === 'default' ? navigate(`/groups/${groupId}`, { replace: true }) : navigate(-1);

  if (!data || startIndex < 0) {
    return (
      <main className={SCREEN}>
        <TopBar mode="dark" onBack={goBack} />
        <PhotoErrorState code="RESOURCE_NOT_FOUND" />
      </main>
    );
  }

  return (
    <PhotoDetail
      groupName={data.groupName}
      photos={data.photos}
      comments={data.comments}
      me={data.me}
      startIndex={startIndex}
      onBack={goBack}
      // 사진 상세를 닫고 카메라로 간다. 카메라에서 뒤로 가면 그룹 상세다
      onShoot={() => navigate('/camera', { replace: true })}
    />
  );
}

interface PhotoDetailProps {
  groupName: string;
  photos: GroupPhoto[];
  /** 사진 id마다 오래된 순 댓글 */
  comments: Record<string, PhotoComment[]>;
  /** 내가 붙이는 이모티콘과 남기는 댓글의 주인 */
  me: StickerAuthor;
  startIndex: number;
  onBack: () => void;
  onShoot: () => void;
}

function PhotoDetail({
  groupName,
  photos: initialPhotos,
  comments: initialComments,
  me,
  startIndex,
  onBack,
  onShoot,
}: PhotoDetailProps) {
  const [index, setIndex] = useState(startIndex);
  // 숨기기는 사진을 넘겨도 유지된다 (ROM-04j)
  const [isHidden, setIsHidden] = useState(false);
  const [isPickerOpen, setIsPickerOpen] = useState(false);
  const [isRaised, setIsRaised] = useState(false);
  const [isCommentsOpen, setIsCommentsOpen] = useState(false);
  // 댓글 시트에서 방금 남긴 댓글. 시트를 닫으면 지운다
  const [sentInSheetId, setSentInSheetId] = useState<string | null>(null);
  const {
    commentsOf,
    send: sendCommentTo,
    remove: removeComment,
    block: blockAuthor,
  } = usePhotoComments(initialComments, me);
  // 닫히는 동안에도 글이 남도록 팝업 내용과 열림을 따로 둔다
  const [confirm, setConfirm] = useState<CommentConfirm | null>(null);
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);
  const { toast, show: showToast } = usePhotoToast();
  const { photos, attach, move, remove, lastAttached } = usePhotoStickers(initialPhotos, me);
  const [trash, setTrash] = useState(FAR_FROM_TRASH);
  // 휴지통에 놓아 줄어드는 중인 이모티콘
  const [removing, setRemoving] = useState<StickerDrag | null>(null);
  const carouselRef = useRef<HTMLDivElement>(null);
  const trashRef = useRef<HTMLDivElement>(null);
  const pickTimerRef = useRef<ReturnType<typeof setTimeout>>(undefined);
  const removeTimerRef = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(
    () => () => {
      clearTimeout(pickTimerRef.current);
      clearTimeout(removeTimerRef.current);
    },
    [],
  );
  const photo = photos[index];
  const comments = commentsOf(photo.id);

  const toggleHidden = () => {
    if (photo.isLocked) {
      showToast(LOCKED_MESSAGE);
      return;
    }
    setIsHidden(!isHidden);
    showToast(isHidden ? '이모티콘이 다시 보여요' : '이모티콘을 숨겼어요');
  };

  const attachSticker = (emoji: string, point: PhotoPoint, isDropped = false) => {
    if (photo.isLocked) {
      showToast(LOCKED_REACTION_MESSAGE);
      return;
    }
    if (attach(photo.id, emoji, point, { isDropped }) === 'full') {
      showToast(LIMIT_MESSAGE);
      return;
    }
    const target = photo.isMine ? '나에게' : `${photo.authorName}님에게`;
    showToast(`${target} 반응을 보냈어요`, { emoji });
  };

  // 한마디는 댓글로 남는다 (ROM-04f)
  const sendComment = (text: string) => {
    sendCommentTo(photo.id, text);
    showToast(photo.isMine ? '댓글을 남겼어요' : `${photo.authorName}님에게 댓글을 남겼어요`);
  };

  const openComments = () => {
    if (photo.isLocked) showToast(LOCKED_MESSAGE);
    else setIsCommentsOpen(true);
  };

  const closeComments = () => {
    setIsCommentsOpen(false);
    setSentInSheetId(null);
  };

  // 내 댓글은 확인 없이 바로 지우고, 남의 댓글은 확인 팝업을 띄운다 (ROM-04n3, 04u1, 04u3)
  const selectCommentMenu = (action: CommentAction, comment: PhotoComment) => {
    if (action === 'delete') {
      removeComment(photo.id, comment.id);
      showToast('댓글을 지웠어요');
      return;
    }
    setConfirm({ action, comment });
    setIsConfirmOpen(true);
  };

  const confirmComment = () => {
    if (!confirm) return;
    setIsConfirmOpen(false);
    if (confirm.action === 'report') {
      showToast('신고가 접수됐어요');
      return;
    }
    blockAuthor(confirm.comment.author);
    showToast(`${confirm.comment.author.name}님을 차단했어요`);
  };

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
    if (card) move(drag.photoId, drag.sticker.id, clientToPhoto(drag.point, card));
  };

  const stickerPress = useStickerPress({
    onDragMove: (point) => setTrash(measureTrash(point)),
    onDrop: dropOwnSticker,
  });
  const lifted = stickerPress.drag ?? removing;

  // 다 찼으면 시트를 열지 않고 한도를 알린다 (ROM-04l)
  const openPicker = () => {
    if (photo.isLocked) showToast(LOCKED_REACTION_MESSAGE);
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
    <main className={`${SCREEN} gap-4 pb-[max(2.875rem,env(safe-area-inset-bottom))]`}>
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
      <div ref={carouselRef} className="relative">
        <PhotoCarousel
          items={photos}
          getKey={({ id }) => id}
          index={index}
          onIndexChange={setIndex}
          renderSlide={(item) => (
            <GroupPhotoSlide
              photo={item}
              isHidden={isHidden}
              attached={lastAttached}
              interaction={{
                press: stickerPress.press,
                isPressShown: stickerPress.isPressShown,
                liftedStickerId: lifted?.sticker.id ?? null,
                onPointerDown: stickerPress.startPress,
              }}
              onMore={() => showToast(NOT_READY_MESSAGE)}
              onShoot={onShoot}
            />
          )}
        />
        <PhotoToast {...toast} />
      </div>
      {/* 남는 높이를 채워 이모티콘 줄과 입력 줄을 화면 아래로 붙인다 */}
      <div className="flex-1">
        <PageIndicator count={photos.length} current={index} />
      </div>
      {/* 이모티콘 줄과 입력 줄은 더보기 시트와 막보다 위에 뜬다. 댓글 시트가 열리면 사라진다 (ROM-04d) */}
      <div
        inert={isCommentsOpen}
        className={`relative z-60 px-4 transition-opacity duration-200 ${isCommentsOpen ? 'opacity-0' : ''}`}
      >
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
          <PhotoInputBar
            commentCount={comments.length}
            onLockedTap={photo.isLocked ? () => showToast(LOCKED_MESSAGE) : undefined}
            onComments={openComments}
            onSend={sendComment}
            onRaisedChange={setIsRaised}
          />
        </div>
        {stickerPress.drag ? <StickerTrash ref={trashRef} nearness={trash} /> : null}
      </div>
      <StickerBubble press={stickerPress.press} isShown={stickerPress.isPressShown} />
      {lifted ? (
        <StickerDragGhost
          sticker={lifted.sticker}
          point={stickerPress.drag && trash.isOver ? trash.center : lifted.point}
          isSnapped={trash.isOver || !stickerPress.drag}
          isRemoving={!stickerPress.drag}
        />
      ) : null}
      <CommentSheet
        isOpen={isCommentsOpen}
        // 확인 팝업이 열려 있으면 Esc는 팝업만 닫는다
        onClose={isConfirmOpen ? () => setIsConfirmOpen(false) : closeComments}
        comments={comments}
        highlightId={sentInSheetId}
        onSend={(text) => setSentInSheetId(sendCommentTo(photo.id, text).id)}
        onMenuSelect={selectCommentMenu}
      />
      {/* 댓글 시트보다 위에 막과 팝업을 띄운다 */}
      <div className="relative z-60">
        <Dialog
          isOpen={isConfirmOpen}
          onClose={() => setIsConfirmOpen(false)}
          {...confirmText(confirm)}
          cancelLabel="취소"
          onConfirm={confirmComment}
        />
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

/** 신고(ROM-04u1)와 차단(ROM-04u3) 확인 팝업의 글 */
function confirmText(confirm: CommentConfirm | null) {
  if (confirm?.action === 'block') {
    const { name } = confirm.comment.author;
    return {
      title: `${name}님을 차단할까요?`,
      description: `서로의 사진과 반응, 댓글이 안 보여요\n${name}님에게는 알리지 않아요`,
      confirmLabel: '차단',
    };
  }
  return {
    title: '이 댓글을 신고할까요?',
    description: '운영팀이 확인하고 조치해요\n누가 신고했는지는 알리지 않아요',
    confirmLabel: '신고',
  };
}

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
