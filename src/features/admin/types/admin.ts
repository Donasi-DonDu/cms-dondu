/**
 * Model data Admin Dashboard DonDu.
 * Diselaraskan dengan PRD-DonDu-Admin-Dashboard.md dan PRD Dondu Platform.
 */

export type ViewDataState = 'normal' | 'loading' | 'empty' | 'error'

export type GoodsModerationStatus =
  | 'Pending'
  | 'Available'
  | 'Revision'
  | 'Rejected'
  | 'Inactive'
  | 'Archived'

export type GoodsRequestStatus =
  | 'Pending'
  | 'Approved'
  | 'Rejected'
  | 'Cancelled'
  | 'In Handover'
  | 'Completed'
  | 'Disputed'

export type CampaignStatus = 'Pending' | 'Approved' | 'Revision' | 'Rejected' | 'Inactive'

export type FundraiserAppStatus = 'Pending' | 'Approved' | 'Rejected' | 'Revision'

export type MoneyPaymentStatus = 'Success' | 'Pending' | 'Failed'

export type WithdrawalStatus = 'Pending' | 'Approved' | 'Processing' | 'Completed' | 'Rejected'

export type ReportStatus = 'Pending' | 'In Review' | 'Resolved' | 'Rejected'

export type UserAccountStatus = 'Aktif' | 'Nonaktif' | 'Diblokir'

/** Satu baris riwayat perubahan status, dipakai untuk menampilkan jejak keputusan Admin. */
export interface StatusHistoryEntry {
  status: string
  timestamp: string
  note: string
  by?: string
}

export interface AdminUser {
  id: string
  name: string
  email: string
  phone: string
  city: string
  registeredAt: string
  uploadedGoodsCount: number
  donationActivityCount: number
  moneyDonationsTotal: number
  status: UserAccountStatus
  isFundraiser: boolean
  statusReason?: string
  statusHistory?: StatusHistoryEntry[]
}

export interface FundraiserApplication {
  id: string
  userId: string
  applicantName: string
  email: string
  nikMasked: string
  bankName: string
  bankAccountMasked: string
  accountHolder: string
  organizationType: string
  submittedAt: string
  agreedTerms: boolean
  status: FundraiserAppStatus
  adminNote?: string
  ktpLabel: string
  faceCheckLabel: string
  statusHistory: StatusHistoryEntry[]
}

export interface GoodsCategory {
  id: string
  type: 'Campaign' | 'Barang'
  name: string
  description: string
  itemCount: number
  active: boolean
  updatedAt: string
}

export interface GoodsItem {
  id: string
  name: string
  description: string
  donorId: string
  donorName: string
  category: string
  quantity: number
  unit: string
  condition: 'Baru' | 'Layak Pakai (Sangat Baik)' | 'Layak Pakai'
  location: string
  uploadedAt: string
  status: GoodsModerationStatus
  activeRequestCount: number
  moderationNote?: string
  photoLabel: string
}

export interface GoodsRequest {
  id: string
  itemId: string
  itemName: string
  donorName: string
  recipientName: string
  quantity: number
  requestedAt: string
  handoverMethod: 'Ambil di Posko' | 'Antar Langsung' | 'Titik Temu Terdekat'
  reason: string
  status: GoodsRequestStatus
  timeline: Array<{
    status: GoodsRequestStatus
    timestamp: string
    note: string
  }>
  disputeNote?: string
  adminResolution?: string
}

export interface AdminCampaign {
  id: string
  title: string
  fundraiserName: string
  category: string
  donationType: 'Uang' | 'Barang' | 'Uang & Barang'
  targetAmount: number
  collectedAmount: number
  submittedAt: string
  status: CampaignStatus
  beneficiaries: string
  summary: string
  posterLabel: string
  fundUsagePlan: string
  documentLabel: string
  moderationNote?: string
  statusHistory: StatusHistoryEntry[]
}

export interface PaymentWebhookLog {
  id: string
  event: string
  httpStatus: number
  receivedAt: string
  payloadSummary: string
}

export interface MoneyTransaction {
  id: string
  transactionCode: string
  donorName: string
  campaignTitle: string
  amount: number
  paymentMethod: 'QRIS Midtrans' | 'BCA Virtual Account' | 'Mandiri VA' | 'GoPay'
  transactedAt: string
  status: MoneyPaymentStatus
  webhookLogs: PaymentWebhookLog[]
}

export interface WithdrawalRequest {
  id: string
  campaignId: string
  campaignTitle: string
  fundraiserName: string
  amount: number
  bankName: string
  accountNumberMasked: string
  accountHolder: string
  requestedAt: string
  status: WithdrawalStatus
  transferProofRef?: string
  adminNote?: string
}

export interface AdminReport {
  id: string
  category:
    | 'Barang tidak sesuai deskripsi'
    | 'Barang tidak layak'
    | 'Pendonasi tidak menyerahkan barang'
    | 'Penerima tidak mengambil barang'
    | 'Tindakan mencurigakan'
    | 'Foto atau deskripsi melanggar'
    | 'Penyalahgunaan platform'
  reporterName: string
  reportedParty: string
  relatedObjectType: 'Barang' | 'Permintaan' | 'Akun' | 'Campaign'
  relatedObjectLabel: string
  relatedObjectId: string
  submittedAt: string
  description: string
  evidenceLabel: string
  status: ReportStatus
  resolutionNote?: string
}

export interface UsageReportItem {
  id: string
  campaignId: string
  campaignTitle: string
  fundraiserName: string
  reportType: 'Penggunaan Dana' | 'Penyaluran Barang'
  amountUsedOrQty: string
  submittedAt: string
  summary: string
  documentationLabel: string
  verifiedByAdmin: boolean
}

export type AdminNotificationCategory =
  | 'Moderasi'
  | 'Campaign'
  | 'Penggalang'
  | 'Laporan'
  | 'Pencairan'
  | 'Transaksi'
  | 'Sistem'

export interface AdminNotification {
  id: string
  title: string
  detail: string
  category: AdminNotificationCategory
  targetRoute: string
  createdAt: string
  read: boolean
}

export interface ActivityLogEntry {
  id: string
  adminName: string
  activityType:
    | 'Persetujuan Barang'
    | 'Penolakan Barang'
    | 'Permintaan Revisi Barang'
    | 'Penonaktifan Barang'
    | 'Penghapusan Barang'
    | 'Perubahan Kategori'
    | 'Penanganan Laporan'
    | 'Penonaktifan Akun'
    | 'Pengaktifan Akun'
    | 'Pemblokiran Akun'
    | 'Verifikasi Penggalang'
    | 'Persetujuan Campaign'
    | 'Penolakan Campaign'
    | 'Permintaan Revisi Campaign'
    | 'Penonaktifan Campaign'
    | 'Penanganan Penarikan Dana'
    | 'Penanganan Sengketa Permintaan'
    | 'Pengaturan Sistem'
  targetObject: string
  previousStatus?: string
  nextStatus?: string
  reason: string
  timestamp: string
}

export interface AdminProfileState {
  name: string
  email: string
  roleLabel: string
  phone: string
  lastLoginAt: string
}

export interface AdminSystemSettings {
  /** Informasi umum platform yang tampil di halaman publik. */
  platformName: string
  platformDescription: string
  contactEmail: string
  contactPhone: string
  /** Kebijakan yang berlaku untuk pengguna dan penggalang. */
  goodsModerationPolicy: string
  withdrawalPolicy: string
  reportHandlingPolicy: string
  /** Keamanan dan akses Admin. */
  requireTwoFactor: boolean
  sessionTimeoutMinutes: number
  allowedAdminEmails: string
  /** Koneksi payment gateway: status saja, tanpa kunci API. */
  midtransConnected: boolean
  midtransMode: 'Sandbox' | 'Production'
  /** Moderasi & batas operasional. */
  requireManualGoodsModeration: boolean
  minWithdrawalAmount: number
  autoMaskCitizenId: boolean
  slaModerationHours: number
}
