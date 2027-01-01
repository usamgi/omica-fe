import { BrowserRouter, Route, Routes } from 'react-router';

import { AddGroupsPage } from './pages/camera/add-groups';
import { CameraPage } from './pages/camera/CameraPage';
import { DeleteAccountPage } from './pages/delete-account';
import { GroupEmojiEditPage } from './pages/group-create/GroupEmojiEditPage';
import { GroupEmojiPage } from './pages/group-create/GroupEmojiPage';
import { GroupInvitePage } from './pages/group-create/GroupInvitePage';
import { GroupNameEditPage } from './pages/group-create/GroupNameEditPage';
import { GroupNicknameEditPage } from './pages/group-create/GroupNicknameEditPage';
import { GroupNamePage } from './pages/group-create/GroupNamePage';
import { GroupSharePage } from './pages/group-share/GroupSharePage';
import { GroupChatPage } from './pages/groups/chat';
import { GroupDetailPage } from './pages/groups/GroupDetailPage';
import { GroupListPage } from './pages/groups/GroupListPage';
import { GroupPhotoDetailPage } from './pages/groups/photo-detail';
import { GroupNicknamePage } from './pages/group-create/GroupNicknamePage';
import { InviteCodePage } from './pages/group-join/InviteCodePage';
import { InviteEntryPage } from './pages/group-join/InviteEntryPage';
import { JoinDonePage } from './pages/group-join/JoinDonePage';
import { JoinGroupPage } from './pages/group-join/JoinGroupPage';
import { JoinNicknamePage } from './pages/group-join/JoinNicknamePage';
import { GroupMembersPage, GroupSettingsPage } from './pages/group-settings';
import { HomePage } from './pages/home/HomePage';
import { NotificationsPage } from './pages/notifications/NotificationsPage';
import { ProfilePage } from './pages/profile/ProfilePage';
import { NoticeDetailPage, NoticeListPage } from './pages/profile/notice';
import { ProfileCameraPage } from './pages/profile/photo-camera';
import { PhotoCropPage } from './pages/profile/photo-crop';
import { PhotoDetailPage } from './pages/profile/photo-detail';
import { PushOpenRedirect } from './pages/notifications/PushOpenRedirect';
import { ProfileSetupPage } from './pages/profile-setup/ProfileSetupPage';
import { LoginPage } from './pages/login/LoginPage';
import { OAuthCallbackPage } from './pages/oauth/OAuthCallbackPage';
import { SettingsPage } from './pages/settings';
import { BlockedListPage } from './pages/settings/blocked';
import { WithdrawDonePage, WithdrawPage } from './pages/settings/withdraw';
import { SplashPage } from './pages/splash/SplashPage';
import { TermDetailPage } from './pages/terms/TermDetailPage';
import { TermsPage } from './pages/terms/TermsPage';
import { useAppPushRegistration } from './services/notifications/use-app-push-registration';
import { AppBackListener } from './shared/app-back/AppBackListener';
import { SessionExpiredRedirect } from './shared/auth/SessionExpiredRedirect';
import { TabLayout } from './shared/ui/tab-layout';
import { Toast } from './shared/ui/toast';

export function App() {
  useAppPushRegistration();

  return (
    <BrowserRouter>
      <SessionExpiredRedirect />
      <PushOpenRedirect />
      <AppBackListener />
      <div className="flex justify-center">
        <div className="relative h-dvh w-full max-w-110 transform-gpu overflow-hidden">
          <div className="h-full [scrollbar-width:none] overflow-y-auto overscroll-y-none [&::-webkit-scrollbar]:hidden">
            <Routes>
              <Route path="/" element={<SplashPage />} />
              <Route path="/login" element={<LoginPage />} />
              <Route path="/oauth/callback" element={<OAuthCallbackPage />} />
              <Route path="/terms" element={<TermsPage />} />
              <Route path="/terms/:termId" element={<TermDetailPage />} />
              <Route path="/delete-account" element={<DeleteAccountPage />} />
              <Route path="/profile-setup" element={<ProfileSetupPage />} />
              <Route element={<TabLayout />}>
                <Route path="/home" element={<HomePage />} />
                <Route path="/groups" element={<GroupListPage />} />
              </Route>
              <Route path="/camera" element={<CameraPage />} />
              <Route path="/camera/add-groups" element={<AddGroupsPage />} />
              <Route path="/notifications" element={<NotificationsPage />} />
              <Route path="/profile" element={<ProfilePage />} />
              <Route path="/profile/photo-camera" element={<ProfileCameraPage />} />
              <Route path="/profile/photo-crop" element={<PhotoCropPage />} />
              <Route path="/profile/photos/:date" element={<PhotoDetailPage />} />
              <Route path="/profile/notices" element={<NoticeListPage />} />
              <Route path="/profile/notices/:noticeId" element={<NoticeDetailPage />} />
              <Route path="/settings" element={<SettingsPage />} />
              <Route path="/settings/terms/:termId" element={<TermDetailPage canAgree={false} />} />
              <Route path="/settings/blocked" element={<BlockedListPage />} />
              <Route path="/settings/withdraw" element={<WithdrawPage />} />
              <Route path="/withdrawn" element={<WithdrawDonePage />} />
              <Route path="/groups/new" element={<GroupNamePage />} />
              <Route path="/groups/new/emoji" element={<GroupEmojiPage />} />
              <Route path="/groups/:groupId" element={<GroupDetailPage />} />
              <Route path="/groups/:groupId/chat" element={<GroupChatPage />} />
              <Route path="/groups/:groupId/share/:date" element={<GroupSharePage />} />
              <Route
                path="/groups/:groupId/photos/:date/:photoId"
                element={<GroupPhotoDetailPage />}
              />
              <Route path="/groups/new/nickname" element={<GroupNicknamePage />} />
              <Route path="/groups/new/invite" element={<GroupInvitePage />} />
              <Route path="/invite/:code" element={<InviteEntryPage />} />
              <Route path="/groups/join" element={<InviteCodePage />} />
              <Route path="/groups/join/confirm" element={<JoinGroupPage />} />
              <Route path="/groups/join/nickname" element={<JoinNicknamePage />} />
              <Route path="/groups/join/done" element={<JoinDonePage />} />
              <Route path="/groups/:groupId/settings" element={<GroupSettingsPage />} />
              <Route path="/groups/:groupId/settings/members" element={<GroupMembersPage />} />
              <Route
                path="/groups/:groupId/settings/nickname"
                element={<GroupNicknameEditPage />}
              />
              <Route path="/groups/:groupId/settings/name" element={<GroupNameEditPage />} />
              <Route path="/groups/:groupId/settings/emoji" element={<GroupEmojiEditPage />} />
            </Routes>
          </div>
          <Toast />
        </div>
      </div>
    </BrowserRouter>
  );
}
