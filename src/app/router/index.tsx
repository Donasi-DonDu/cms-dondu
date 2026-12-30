import { lazy, useEffect } from "react";
import { Navigate, Outlet, Route, Routes, useLocation } from "react-router-dom";

import { AdminGate } from "@/features/admin/components/AdminGate";
import { AdminSimulationProvider } from "@/features/admin/data/adminSimulationStore";
import { FundraiserGate } from "@/features/my-campaigns/components/FundraiserGate";

const LandingPage = lazy(() => import("@/features/landing/pages/LandingPage"));
const TermsPage = lazy(() => import("@/features/landing/pages/TermsPage"));
const PrivacyPage = lazy(() => import("@/features/landing/pages/PrivacyPage"));
const CatalogPage = lazy(() => import("@/features/catalog/pages/CatalogPage"));
const DetailCatalogPage = lazy(() => import("@/features/catalog/pages/DetailCatalogPage"));
const CampaignChatPage = lazy(() => import("@/features/catalog/pages/CampaignChatPage"));
const SearchPage = lazy(() => import("@/features/catalog/pages/SearchPage"));
const SearchHistoryPage = lazy(() => import("@/features/catalog/pages/SearchHistoryPage"));
const HelpPage = lazy(() => import("@/features/help/pages/HelpPage"));
const HowToDonatePage = lazy(() => import("@/features/how-to-donate/pages/HowToDonatePage"));
const HowToFundraisePage = lazy(
  () => import("@/features/how-to-fundraise/pages/HowToFundraisePage"),
);

const ProfilePage = lazy(() => import("@/features/account/pages/ProfilePage"));
const DonationHistoryPage = lazy(
  () => import("@/features/account/pages/DonationHistoryPage"),
);
const SavedDonationsPage = lazy(
  () => import("@/features/account/pages/SavedDonationsPage"),
);
const FundraiserApplicationPage = lazy(
  () => import("@/features/account/pages/FundraiserApplicationPage"),
);
const FundraiserRegistrationPage = lazy(
  () => import("@/features/account/pages/FundraiserRegistrationPage"),
);
const NotificationSettingsPage = lazy(
  () => import("@/features/account/pages/NotificationSettingsPage"),
);
const AccountSettingsPage = lazy(
  () => import("@/features/account/pages/AccountSettingsPage"),
);

const MyCampaignsPage = lazy(
  () => import("@/features/my-campaigns/pages/MyCampaignsPage"),
);
const MyCampaignFormPage = lazy(
  () => import("@/features/my-campaigns/pages/MyCampaignFormPage"),
);
const MyCampaignDetailPage = lazy(
  () => import("@/features/my-campaigns/pages/MyCampaignDetailPage"),
);
const MyCampaignMonitoringPage = lazy(
  () => import("@/features/my-campaigns/pages/MyCampaignMonitoringPage"),
);

const LoginPage = lazy(() => import("@/features/auth/pages/LoginPage"));
const RegisterPage = lazy(() => import("@/features/auth/pages/RegisterPage"));
const GoogleCallbackPage = lazy(() => import("@/features/auth/pages/GoogleCallbackPage"));
const GoogleCompleteRegistrationPage = lazy(
  () => import("@/features/auth/pages/GoogleCompleteRegistrationPage"),
);

const AdminDashboardPage = lazy(() => import("@/features/admin/pages/AdminDashboardPage"));
const AdminGoodsListPage = lazy(() => import("@/features/admin/pages/AdminGoodsListPage"));
const AdminCategoriesPage = lazy(() => import("@/features/admin/pages/AdminCategoriesPage"));
const AdminGoodsRequestsPage = lazy(() => import("@/features/admin/pages/AdminGoodsRequestsPage"));
const AdminCampaignsPage = lazy(() => import("@/features/admin/pages/AdminCampaignsPage"));
const AdminUsersPage = lazy(() => import("@/features/admin/pages/AdminUsersPage"));
const AdminMoneyDonationsPage = lazy(() => import("@/features/admin/pages/AdminMoneyDonationsPage"));
const AdminPaymentLogsPage = lazy(() => import("@/features/admin/pages/AdminPaymentLogsPage"));
const AdminWithdrawalsPage = lazy(() => import("@/features/admin/pages/AdminWithdrawalsPage"));
const AdminUserReportsPage = lazy(() => import("@/features/admin/pages/AdminUserReportsPage"));
const AdminTransparencyPage = lazy(() => import("@/features/admin/pages/AdminTransparencyPage"));
const AdminFundraiserVerificationPage = lazy(
  () => import("@/features/admin/pages/AdminFundraiserVerificationPage"),
);
const AdminGoodsModerationPage = lazy(
  () => import("@/features/admin/pages/AdminGoodsModerationPage"),
);
const AdminProfilePage = lazy(() => import("@/features/admin/pages/AdminProfilePage"));
const AdminNotificationsPage = lazy(() => import("@/features/admin/pages/AdminNotificationsPage"));
const AdminActivityLogsPage = lazy(() => import("@/features/admin/pages/AdminActivityLogsPage"));
const AdminSettingsPage = lazy(() => import("@/features/admin/pages/AdminSettingsPage"));
const AdminFaqsPage = lazy(() => import("@/features/admin/pages/AdminFaqsPage"));

export function ScrollManager() {
  const { pathname, hash } = useLocation();

  useEffect(() => {
    if (!hash) {
      window.scrollTo({ top: 0, behavior: "instant" });
    }
  }, [pathname, hash]);

  return null;
}

export function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<LandingPage />} />
      <Route path="/syarat-dan-ketentuan" element={<TermsPage />} />
      <Route path="/kebijakan-privasi" element={<PrivacyPage />} />
      <Route path="/katalog" element={<CatalogPage />} />
      <Route path="/katalog/:id" element={<DetailCatalogPage />} />
      <Route path="/katalog/chat" element={<CampaignChatPage />} />
      <Route path="/search" element={<SearchPage />} />
      <Route path="/search/history" element={<SearchHistoryPage />} />
      <Route path="/cara-berdonasi" element={<HowToDonatePage />} />
      <Route path="/cara-menggalang-donasi" element={<HowToFundraisePage />} />
      <Route path="/bantuan" element={<HelpPage />} />
      <Route path="/profil" element={<ProfilePage />} />
      <Route path="/riwayat-donasi" element={<DonationHistoryPage />} />
      <Route path="/donasi-tersimpan" element={<SavedDonationsPage />} />
      <Route path="/pengajuan-penggalang-dana" element={<FundraiserApplicationPage />} />
      <Route
        path="/pengajuan-penggalang-dana/pendaftaran"
        element={<FundraiserRegistrationPage />}
      />
      <Route path="/pengaturan-notifikasi" element={<NotificationSettingsPage />} />
      <Route path="/pengaturan-akun" element={<AccountSettingsPage />} />
      <Route
        path="/campaign-saya"
        element={
          <FundraiserGate>
            <MyCampaignsPage />
          </FundraiserGate>
        }
      />
      <Route
        path="/campaign-saya/baru"
        element={
          <FundraiserGate>
            <MyCampaignFormPage />
          </FundraiserGate>
        }
      />
      <Route
        path="/campaign-saya/:id"
        element={
          <FundraiserGate>
            <MyCampaignDetailPage />
          </FundraiserGate>
        }
      />
      <Route
        path="/campaign-saya/:id/edit"
        element={
          <FundraiserGate>
            <MyCampaignFormPage />
          </FundraiserGate>
        }
      />
      <Route
        path="/campaign-saya/:id/monitoring"
        element={
          <FundraiserGate>
            <MyCampaignMonitoringPage />
          </FundraiserGate>
        }
      />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />
      <Route path="/auth/google/callback" element={<GoogleCallbackPage />} />
      <Route
        path="/auth/google/complete-registration"
        element={<GoogleCompleteRegistrationPage />}
      />

      {/* Admin Dashboard Routes */}
      <Route
        path="/admin"
        element={
          <AdminGate>
            <AdminSimulationProvider>
              <Outlet />
            </AdminSimulationProvider>
          </AdminGate>
        }
      >
        <Route index element={<AdminDashboardPage />} />
        <Route path="pengguna" element={<AdminUsersPage />} />
        <Route path="penggalang-dana" element={<AdminFundraiserVerificationPage />} />
        <Route path="campaign" element={<AdminCampaignsPage />} />
        <Route path="barang" element={<AdminGoodsListPage />} />
        <Route path="barang/moderasi" element={<AdminGoodsModerationPage />} />
        <Route path="barang/kategori" element={<AdminCategoriesPage />} />
        <Route path="permintaan-barang" element={<AdminGoodsRequestsPage />} />
        <Route path="donasi-uang" element={<AdminMoneyDonationsPage />} />
        <Route path="riwayat-pembayaran" element={<AdminPaymentLogsPage />} />
        <Route path="pencairan-dana" element={<AdminWithdrawalsPage />} />
        <Route path="laporan-pengguna" element={<AdminUserReportsPage />} />
        <Route path="transparansi" element={<AdminTransparencyPage />} />
        <Route path="faq" element={<AdminFaqsPage />} />
        <Route path="notifikasi" element={<AdminNotificationsPage />} />
        <Route path="profil" element={<AdminProfilePage />} />
        <Route path="pengaturan" element={<AdminSettingsPage />} />
        <Route path="log-aktivitas" element={<AdminActivityLogsPage />} />

        {/* Rute lama dialihkan agar tautan tersimpan tetap berfungsi. */}
        <Route
          path="penarikan-dana"
          element={<Navigate to="/admin/pencairan-dana" replace />}
        />
        <Route path="laporan" element={<Navigate to="/admin/laporan-pengguna" replace />} />
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}