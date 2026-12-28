import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'

import type {
  ActivityLogEntry,
  AdminCampaign,
  AdminNotification,
  AdminProfileState,
  AdminReport,
  AdminSystemSettings,
  AdminUser,
  CampaignStatus,
  FundraiserApplication,
  FundraiserAppStatus,
  GoodsCategory,
  GoodsItem,
  GoodsModerationStatus,
  GoodsRequest,
  MoneyTransaction,
  ReportStatus,
  UsageReportItem,
  UserAccountStatus,
  ViewDataState,
  WithdrawalRequest,
  WithdrawalStatus,
} from '@/features/admin/types/admin'
import { CategoryDeletionError } from '@/features/admin/data/adminSimulationErrors'

const STORAGE_KEY = 'dondu_admin_simulation_v2'

export interface AdminToast {
  id: string
  tone: 'success' | 'error' | 'info'
  message: string
}

interface AdminSimulationState {
  users: AdminUser[]
  fundraiserApps: FundraiserApplication[]
  categories: GoodsCategory[]
  goods: GoodsItem[]
  goodsRequests: GoodsRequest[]
  campaigns: AdminCampaign[]
  moneyTransactions: MoneyTransaction[]
  withdrawals: WithdrawalRequest[]
  reports: AdminReport[]
  usageReports: UsageReportItem[]
  notifications: AdminNotification[]
  activityLogs: ActivityLogEntry[]
  profile: AdminProfileState
  settings: AdminSystemSettings
}

function nowTimestamp(): string {
  const now = new Date()
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())} ${pad(now.getHours())}:${pad(now.getMinutes())}`
}

function createInitialState(): AdminSimulationState {
  return {
    users: [
      {
        id: 'USR-001',
        name: 'Raka Pratama',
        email: 'raka.pratama@simulasi.dondu.id',
        phone: '0812-3400-1101',
        city: 'Malang',
        registeredAt: '2026-11-04',
        uploadedGoodsCount: 3,
        donationActivityCount: 5,
        moneyDonationsTotal: 750000,
        status: 'Aktif',
        isFundraiser: true,
      },
      {
        id: 'USR-002',
        name: 'Siti Aminah',
        email: 'siti.aminah@simulasi.dondu.id',
        phone: '0813-5520-8812',
        city: 'Surabaya',
        registeredAt: '2026-11-10',
        uploadedGoodsCount: 2,
        donationActivityCount: 3,
        moneyDonationsTotal: 300000,
        status: 'Aktif',
        isFundraiser: false,
      },
      {
        id: 'USR-003',
        name: 'Komunitas Peduli Timur',
        email: 'pedulitimur@simulasi.dondu.id',
        phone: '0856-9012-3344',
        city: 'Sidoarjo',
        registeredAt: '2026-11-15',
        uploadedGoodsCount: 1,
        donationActivityCount: 4,
        moneyDonationsTotal: 1200000,
        status: 'Aktif',
        isFundraiser: true,
      },
      {
        id: 'USR-004',
        name: 'Bima Wijaya',
        email: 'bima.wijaya@simulasi.dondu.id',
        phone: '0821-7700-4455',
        city: 'Batu',
        registeredAt: '2026-11-22',
        uploadedGoodsCount: 1,
        donationActivityCount: 1,
        moneyDonationsTotal: 0,
        status: 'Nonaktif',
        isFundraiser: false,
        statusReason: 'Terindikasi mengunggah foto barang yang tidak sesuai kondisi asli.',
        statusHistory: [
          { status: 'Aktif', timestamp: '2026-11-22 08:00', note: 'Akun terdaftar dan aktif.', by: 'Sistem' },
          {
            status: 'Nonaktif',
            timestamp: '2026-12-06 13:25',
            note: 'Terindikasi mengunggah foto barang yang tidak sesuai kondisi asli.',
            by: 'Admin Utama DonDu',
          },
        ],
      },
    ],
    fundraiserApps: [
      {
        id: 'FND-102',
        userId: 'USR-001',
        applicantName: 'Raka Pratama',
        email: 'raka.pratama@simulasi.dondu.id',
        nikMasked: '3573••••••••0091',
        bankName: 'Bank BRI',
        bankAccountMasked: '0091••••••2277',
        accountHolder: 'Raka Pratama',
        organizationType: 'Perorangan',
        submittedAt: '2026-12-13 14:05',
        agreedTerms: true,
        status: 'Pending',
        ktpLabel: 'Foto KTP (2 sisi, terbaca)',
        faceCheckLabel: 'Verifikasi wajah lulus 1 kali',
        statusHistory: [
          { status: 'Pending', timestamp: '2026-12-13 14:05', note: 'Pengajuan dikirim dan menunggu pemeriksaan Admin.', by: 'Pemohon' },
        ],
      },
      {
        id: 'FND-101',
        userId: 'USR-002',
        applicantName: 'Siti Aminah',
        email: 'siti.aminah@simulasi.dondu.id',
        nikMasked: '3578••••••••0042',
        bankName: 'Bank Mandiri',
        bankAccountMasked: '1400••••••8821',
        accountHolder: 'Siti Aminah',
        organizationType: 'Relawan Komunitas Pendidikan',
        submittedAt: '2026-12-12 09:30',
        agreedTerms: true,
        status: 'Pending',
        ktpLabel: 'Foto KTP (2 sisi, terbaca)',
        faceCheckLabel: 'Verifikasi wajah lulus 2 kali percobaan',
        statusHistory: [
          { status: 'Pending', timestamp: '2026-12-12 09:30', note: 'Pengajuan dikirim dan menunggu pemeriksaan Admin.', by: 'Pemohon' },
        ],
      },
      {
        id: 'FND-100',
        userId: 'USR-003',
        applicantName: 'Komunitas Peduli Timur',
        email: 'pedulitimur@simulasi.dondu.id',
        nikMasked: '3515••••••••0118',
        bankName: 'Bank BCA',
        bankAccountMasked: '0118••••••4410',
        accountHolder: 'Yayasan Peduli Timur',
        organizationType: 'Lembaga Sosial Terdaftar',
        submittedAt: '2026-11-18 14:15',
        agreedTerms: true,
        status: 'Approved',
        adminNote: 'Identitas KTP dan rekening organisasi terverifikasi.',
        ktpLabel: 'Foto KTP penanggung jawab + NPWP lembaga',
        faceCheckLabel: 'Verifikasi wajah lulus',
        statusHistory: [
          { status: 'Pending', timestamp: '2026-11-18 14:15', note: 'Pengajuan dikirim.', by: 'Pemohon' },
          { status: 'Approved', timestamp: '2026-11-19 10:02', note: 'Identitas KTP dan rekening organisasi terverifikasi.', by: 'Admin Utama DonDu' },
        ],
      },
      {
        id: 'FND-099',
        userId: 'USR-004',
        applicantName: 'Bima Wijaya',
        email: 'bima.wijaya@simulasi.dondu.id',
        nikMasked: '3579••••••••0310',
        bankName: 'Bank Danamon',
        bankAccountMasked: '0310••••••5512',
        accountHolder: 'Bima Wijaya',
        organizationType: 'Perorangan',
        submittedAt: '2026-12-02 16:40',
        agreedTerms: true,
        status: 'Rejected',
        adminNote: 'Foto KTP buram dan nama pemilik rekening tidak sesuai dengan data diri.',
        ktpLabel: 'Foto KTP (sisi depan, buram)',
        faceCheckLabel: 'Verifikasi wajah gagal 3 kali',
        statusHistory: [
          { status: 'Pending', timestamp: '2026-12-02 16:40', note: 'Pengajuan dikirim.', by: 'Pemohon' },
          { status: 'Rejected', timestamp: '2026-12-03 09:15', note: 'Foto KTP buram dan nama pemilik rekening tidak sesuai.', by: 'Admin Utama DonDu' },
        ],
      },
    ],
    categories: [
      { id: 'CAT-01', type: 'Barang', name: 'Pakaian', description: 'Pakaian layak pakai anak hingga dewasa', itemCount: 2, active: true, updatedAt: '2026-12-01' },
      { id: 'CAT-02', type: 'Barang', name: 'Makanan dan Kebutuhan Pokok', description: 'Sembako kemasan tertutup dan tahan simpan', itemCount: 1, active: true, updatedAt: '2026-12-01' },
      { id: 'CAT-03', type: 'Barang', name: 'Buku dan Alat Tulis', description: 'Buku pelajaran, bacaan anak, serta perlengkapan sekolah', itemCount: 1, active: true, updatedAt: '2026-12-02' },
      { id: 'CAT-04', type: 'Barang', name: 'Elektronik', description: 'Perangkat belajar atau rumah tangga berfungsi normal', itemCount: 1, active: true, updatedAt: '2026-12-04' },
      { id: 'CAT-05', type: 'Barang', name: 'Perlengkapan Rumah Tangga', description: 'Alat masak, selimut, dan perlengkapan harian', itemCount: 1, active: true, updatedAt: '2026-12-05' },
      { id: 'CAT-06', type: 'Barang', name: 'Perlengkapan Bayi', description: 'Kereta dorong, selimut bayi, dan perlengkapan balita', itemCount: 0, active: true, updatedAt: '2026-12-05' },
      { id: 'CAT-07', type: 'Barang', name: 'Kesehatan', description: 'Alat bantu mobilitas dan kotak P3K tersegel', itemCount: 1, active: true, updatedAt: '2026-12-06' },
      { id: 'CAT-08', type: 'Barang', name: 'Lainnya', description: 'Barang layak guna di luar kategori utama', itemCount: 0, active: false, updatedAt: '2026-12-06' },
      { id: 'CAT-09', type: 'Campaign', name: 'Pendidikan', description: 'Sekolah, beasiswa, dan fasilitas belajar', itemCount: 1, active: true, updatedAt: '2026-12-01' },
      { id: 'CAT-10', type: 'Campaign', name: 'Bencana', description: 'Tanggap darurat bencana alam dan sosial', itemCount: 1, active: true, updatedAt: '2026-12-03' },
      { id: 'CAT-11', type: 'Campaign', name: 'Kesehatan', description: 'Pengobatan, alat kesehatan, dan bantuan medis', itemCount: 1, active: true, updatedAt: '2026-12-04' },
      { id: 'CAT-12', type: 'Campaign', name: 'Sosial dan Kemanusiaan', description: 'Bantuan hidup dasar bagi keluarga prasejahtera', itemCount: 0, active: true, updatedAt: '2026-12-05' },
      { id: 'CAT-13', type: 'Campaign', name: 'Lingkungan', description: 'Konservasi, kebersihan, dan penghijauan', itemCount: 0, active: false, updatedAt: '2026-12-06' },
    ],
    goods: [
      {
        id: 'BRG-204',
        name: 'Paket Buku Pelajaran SD Kelas 4-6',
        description: 'Kumpulan buku matematika, IPA, dan bahasa Indonesia edisi kurikulum terbaru. Kondisi bersih tanpa coretan.',
        donorId: 'USR-001',
        donorName: 'Raka Pratama',
        category: 'Buku dan Alat Tulis',
        quantity: 24,
        unit: 'paket',
        condition: 'Layak Pakai (Sangat Baik)',
        location: 'Lowokwaru, Kota Malang',
        uploadedAt: '2026-12-13 10:15',
        status: 'Pending',
        activeRequestCount: 0,
        photoLabel: 'Foto Paket Buku SD (3 sudut)',
      },
      {
        id: 'BRG-203',
        name: 'Kursi Roda Lipat Standar Rumah Sakit',
        description: 'Kursi roda rangka baja lipat, ban masih tebal, rem berfungsi baik. Siap dijemput di posko terdekat.',
        donorId: 'USR-002',
        donorName: 'Siti Aminah',
        category: 'Kesehatan',
        quantity: 1,
        unit: 'unit',
        condition: 'Layak Pakai (Sangat Baik)',
        location: 'Gubeng, Kota Surabaya',
        uploadedAt: '2026-12-13 08:40',
        status: 'Pending',
        activeRequestCount: 0,
        photoLabel: 'Foto Kursi Roda Lipat',
      },
      {
        id: 'BRG-202',
        name: 'Jaket Hangat & Selimut Tebal Dewasa',
        description: 'Sudah dicuci bersih dan dikemas plastik vakum untuk warga terdampak cuaca dingin.',
        donorId: 'USR-003',
        donorName: 'Komunitas Peduli Timur',
        category: 'Pakaian',
        quantity: 15,
        unit: 'pcs',
        condition: 'Layak Pakai',
        location: 'Buduran, Sidoarjo',
        uploadedAt: '2026-12-10 15:20',
        status: 'Available',
        activeRequestCount: 1,
        photoLabel: 'Foto Jaket & Selimut',
      },
      {
        id: 'BRG-201',
        name: 'Laptop Belajar 14 Inci Bekas Pakai',
        description: 'RAM 8GB, SSD 256GB, baterai bertahan 2 jam. Cocok untuk pelajar SMA.',
        donorId: 'USR-001',
        donorName: 'Raka Pratama',
        category: 'Elektronik',
        quantity: 1,
        unit: 'unit',
        condition: 'Layak Pakai (Sangat Baik)',
        location: 'Klojen, Kota Malang',
        uploadedAt: '2026-12-09 11:00',
        status: 'Available',
        activeRequestCount: 1,
        photoLabel: 'Foto Laptop & Charger',
      },
      {
        id: 'BRG-200',
        name: 'Kompor Gas 2 Tungku + Selang Regulator',
        description: 'Mohon sertakan foto uji nyala api sebelum disetujui tampil di katalog.',
        donorId: 'USR-002',
        donorName: 'Siti Aminah',
        category: 'Perlengkapan Rumah Tangga',
        quantity: 1,
        unit: 'set',
        condition: 'Layak Pakai',
        location: 'Wonokromo, Surabaya',
        uploadedAt: '2026-12-08 17:10',
        status: 'Revision',
        activeRequestCount: 0,
        moderationNote: 'Tambahkan foto detail tungku dan keterangan uji fungsi.',
        photoLabel: 'Foto Kompor Gas',
      },
      {
        id: 'BRG-199',
        name: 'Pakaian Bekas Campur Tanpa Sortir',
        description: 'Karung pakaian campur belum disortir.',
        donorId: 'USR-004',
        donorName: 'Bima Wijaya',
        category: 'Pakaian',
        quantity: 2,
        unit: 'karung',
        condition: 'Layak Pakai',
        location: 'Kota Batu',
        uploadedAt: '2026-12-06 13:05',
        status: 'Rejected',
        activeRequestCount: 0,
        moderationNote: 'Foto tidak menampilkan kondisi tiap pakaian dan jumlah tidak terukur.',
        photoLabel: 'Foto Karung Pakaian',
      },
    ],
    goodsRequests: [
      {
        id: 'REQ-501',
        itemId: 'BRG-202',
        itemName: 'Jaket Hangat & Selimut Tebal Dewasa',
        donorName: 'Komunitas Peduli Timur',
        recipientName: 'Posko Warga Tanggulangin',
        quantity: 8,
        requestedAt: '2026-12-12 13:45',
        handoverMethod: 'Ambil di Posko',
        reason: 'Dibutuhkan keluarga terdampak banjir di RT 04.',
        status: 'In Handover',
        timeline: [
          { status: 'Pending', timestamp: '2026-12-12 13:45', note: 'Penerima mengajukan permintaan 8 pcs.' },
          { status: 'Approved', timestamp: '2026-12-12 15:10', note: 'Disetujui langsung oleh pendonasi.' },
          { status: 'In Handover', timestamp: '2026-12-13 09:00', note: 'Dijadwalkan serah terima di Posko Buduran.' },
        ],
      },
      {
        id: 'REQ-500',
        itemId: 'BRG-201',
        itemName: 'Laptop Belajar 14 Inci Bekas Pakai',
        donorName: 'Raka Pratama',
        recipientName: 'Nadia Putri',
        quantity: 1,
        requestedAt: '2026-12-11 10:20',
        handoverMethod: 'Titik Temu Terdekat',
        reason: 'Untuk persiapan tugas akhir SMK.',
        status: 'Disputed',
        disputeNote: 'Penerima melaporkan charger yang diterima berbeda dengan foto deskripsi.',
        timeline: [
          { status: 'Pending', timestamp: '2026-12-11 10:20', note: 'Permintaan dikirim ke pendonasi.' },
          { status: 'Approved', timestamp: '2026-12-11 14:00', note: 'Disetujui pendonasi.' },
          { status: 'In Handover', timestamp: '2026-12-12 16:00', note: 'Penyerahan dilakukan.' },
          { status: 'Disputed', timestamp: '2026-12-13 11:30', note: 'Kendala dilaporkan penerima terkait kelengkapan charger.' },
        ],
      },
      {
        id: 'REQ-499',
        itemId: 'BRG-202',
        itemName: 'Jaket Hangat & Selimut Tebal Dewasa',
        donorName: 'Komunitas Peduli Timur',
        recipientName: 'Panti Asuhan Harapan',
        quantity: 7,
        requestedAt: '2026-12-10 18:00',
        handoverMethod: 'Antar Langsung',
        reason: 'Persiapan musim hujan untuk anak asuh.',
        status: 'Completed',
        timeline: [
          { status: 'Pending', timestamp: '2026-12-10 18:00', note: 'Permintaan diajukan.' },
          { status: 'Approved', timestamp: '2026-12-10 19:15', note: 'Disetujui pendonasi.' },
          { status: 'Completed', timestamp: '2026-12-11 16:30', note: 'Barang diterima dengan baik oleh penerima.' },
        ],
      },
    ],
    campaigns: [
      {
        id: 'CMP-301',
        title: 'Renovasi Perpustakaan SD Negeri 03 Poncokusumo',
        fundraiserName: 'Raka Pratama',
        category: 'Pendidikan',
        donationType: 'Uang & Barang',
        targetAmount: 25000000,
        collectedAmount: 14250000,
        submittedAt: '2026-12-01',
        status: 'Approved',
        beneficiaries: '185 siswa sekolah dasar di Kecamatan Poncokusumo',
        summary: 'Pengadaan rak buku, perbaikan atap ruang baca, dan pengumpulan buku bacaan layak pakai.',
        posterLabel: 'Poster ruang perpustakaan sebelum renovasi',
        fundUsagePlan: '45% bahan bangunan, 30% jasa tukang, 25% pengadaan buku dan rak.',
        documentLabel: 'Surat permohonan sekolah + rincian anggaran',
        statusHistory: [
          { status: 'Pending', timestamp: '2026-12-01 09:00', note: 'Campaign diajukan oleh penggalang.', by: 'Raka Pratama' },
          { status: 'Approved', timestamp: '2026-12-02 10:30', note: 'Dokumen sekolah dan rencana penggunaan dana lengkap.', by: 'Admin Utama DonDu' },
        ],
      },
      {
        id: 'CMP-302',
        title: 'Bantuan Logistik & Alat Kesehatan Warga Terdampak Banjir',
        fundraiserName: 'Komunitas Peduli Timur',
        category: 'Bencana',
        donationType: 'Uang & Barang',
        targetAmount: 40000000,
        collectedAmount: 0,
        submittedAt: '2026-12-13',
        status: 'Pending',
        beneficiaries: '120 kepala keluarga di Kecamatan Tanggulangin',
        summary: 'Penggalangan dana darurat pangan serta barang selimut dan kotak P3K.',
        posterLabel: 'Foto posko tanggap darurat Tanggulangin',
        fundUsagePlan: '50% bahan pangan, 30% alat kesehatan, 20% transportasi penyaluran.',
        documentLabel: 'Surat rekomendasi BPBD kecamatan',
        statusHistory: [
          { status: 'Pending', timestamp: '2026-12-13 08:20', note: 'Campaign diajukan dan menunggu verifikasi Admin.', by: 'Komunitas Peduli Timur' },
        ],
      },
      {
        id: 'CMP-303',
        title: 'Klinik Keliling Lansia Pesisir Selatan',
        fundraiserName: 'Raka Pratama',
        category: 'Kesehatan',
        donationType: 'Uang',
        targetAmount: 18000000,
        collectedAmount: 0,
        submittedAt: '2026-12-11',
        status: 'Revision',
        beneficiaries: '90 warga lansia pesisir',
        summary: 'Pemeriksaan tekanan darah dan obat dasar bulanan.',
        posterLabel: 'Foto tim kesehatan saat kegiatan sebelumnya',
        fundUsagePlan: 'Rincian anggaran per kegiatan belum dilampirkan.',
        documentLabel: 'Proposal kegiatan (belum lengkap)',
        moderationNote: 'Lampirkan rincian rencana anggaran biaya pemeriksaan.',
        statusHistory: [
          { status: 'Pending', timestamp: '2026-12-11 11:00', note: 'Campaign diajukan.', by: 'Raka Pratama' },
          { status: 'Revision', timestamp: '2026-12-12 09:40', note: 'Lampirkan rincian rencana anggaran biaya pemeriksaan.', by: 'Admin Utama DonDu' },
        ],
      },
      {
        id: 'CMP-304',
        title: 'Paket Sembako Bulanan Lansia Terlantar',
        fundraiserName: 'Komunitas Peduli Timur',
        category: 'Sosial dan Kemanusiaan',
        donationType: 'Uang',
        targetAmount: 12000000,
        collectedAmount: 3750000,
        submittedAt: '2026-11-25',
        status: 'Approved',
        beneficiaries: '45 lansia terlantar di 3 kelurahan',
        summary: 'Paket beras, minyak, telur, dan susu bulanan selama enam bulan.',
        posterLabel: 'Foto penyaluran paket sembako periode lalu',
        fundUsagePlan: '70% pembelian paket sembako, 20% distribusi, 10% admin kegiatan.',
        documentLabel: 'Data penerima + nota pembelian periode lalu',
        statusHistory: [
          { status: 'Pending', timestamp: '2026-11-25 10:00', note: 'Campaign diajukan.', by: 'Komunitas Peduli Timur' },
          { status: 'Approved', timestamp: '2026-11-26 13:15', note: 'Data penerima dan anggaran terverifikasi.', by: 'Admin Utama DonDu' },
        ],
      },
    ],
    moneyTransactions: [
      {
        id: 'TRX-801',
        transactionCode: 'DONDU-MID-20261213-01',
        donorName: 'Siti Aminah',
        campaignTitle: 'Renovasi Perpustakaan SD Negeri 03 Poncokusumo',
        amount: 250000,
        paymentMethod: 'QRIS Midtrans',
        transactedAt: '2026-12-13 11:20',
        status: 'Success',
        webhookLogs: [
          {
            id: 'WH-01',
            event: 'settlement',
            httpStatus: 200,
            receivedAt: '2026-12-13 11:20:14',
            payloadSummary: 'transaction_status=settlement, gross_amount=250000.00, payment_type=qris',
          },
        ],
      },
      {
        id: 'TRX-802',
        transactionCode: 'DONDU-MID-20261213-02',
        donorName: 'Komunitas Peduli Timur',
        campaignTitle: 'Renovasi Perpustakaan SD Negeri 03 Poncokusumo',
        amount: 1200000,
        paymentMethod: 'BCA Virtual Account',
        transactedAt: '2026-12-13 13:05',
        status: 'Pending',
        webhookLogs: [
          {
            id: 'WH-02',
            event: 'pending',
            httpStatus: 200,
            receivedAt: '2026-12-13 13:05:02',
            payloadSummary: 'transaction_status=pending, gross_amount=1200000.00, va_bank=bca',
          },
        ],
      },
      {
        id: 'TRX-803',
        transactionCode: 'DONDU-MID-20261212-09',
        donorName: 'Raka Pratama',
        campaignTitle: 'Renovasi Perpustakaan SD Negeri 03 Poncokusumo',
        amount: 500000,
        paymentMethod: 'GoPay',
        transactedAt: '2026-12-12 19:40',
        status: 'Failed',
        webhookLogs: [
          {
            id: 'WH-03',
            event: 'expire',
            httpStatus: 200,
            receivedAt: '2026-12-12 19:55:00',
            payloadSummary: 'transaction_status=expire, gross_amount=500000.00, payment_type=gopay',
          },
        ],
      },
    ],
    withdrawals: [
      {
        id: 'WDR-401',
        campaignId: 'CMP-301',
        campaignTitle: 'Renovasi Perpustakaan SD Negeri 03 Poncokusumo',
        fundraiserName: 'Raka Pratama',
        amount: 5000000,
        bankName: 'Bank Mandiri',
        accountNumberMasked: '1440••••••3109',
        accountHolder: 'Raka Pratama',
        requestedAt: '2026-12-13 09:50',
        status: 'Pending',
      },
      {
        id: 'WDR-400',
        campaignId: 'CMP-301',
        campaignTitle: 'Renovasi Perpustakaan SD Negeri 03 Poncokusumo',
        fundraiserName: 'Raka Pratama',
        amount: 4000000,
        bankName: 'Bank Mandiri',
        accountNumberMasked: '1440••••••3109',
        accountHolder: 'Raka Pratama',
        requestedAt: '2026-12-08 16:00',
        status: 'Completed',
        transferProofRef: 'TRF-MND-20261209-771',
        adminNote: 'Dana tahap 1 dicairkan untuk pembelian bahan kayu rak buku.',
      },
    ],
    reports: [
      {
        id: 'RPT-701',
        category: 'Barang tidak sesuai deskripsi',
        reporterName: 'Nadia Putri',
        reportedParty: 'Raka Pratama',
        relatedObjectType: 'Permintaan',
        relatedObjectLabel: 'REQ-500 (Laptop Belajar 14 Inci)',
        relatedObjectId: 'REQ-500',
        submittedAt: '2026-12-13 11:35',
        description: 'Charger laptop yang diserahkan bukan adaptor bawaan seperti yang difoto pada deskripsi barang.',
        evidenceLabel: 'Foto adaptor yang diterima + tangkapan layar chat penyerahan',
        status: 'Pending',
      },
      {
        id: 'RPT-700',
        category: 'Foto atau deskripsi melanggar',
        reporterName: 'Siti Aminah',
        reportedParty: 'Bima Wijaya',
        relatedObjectType: 'Barang',
        relatedObjectLabel: 'BRG-199 (Pakaian Bekas Campur)',
        relatedObjectId: 'BRG-199',
        submittedAt: '2026-12-06 12:30',
        description: 'Unggahan hanya menampilkan karung tertutup tanpa rincian kondisi barang.',
        evidenceLabel: 'Tangkapan layar halaman unggahan barang',
        status: 'Resolved',
        resolutionNote: 'Barang ditolak melalui moderasi dan akun terlapor dinonaktifkan sementara.',
      },
    ],
    usageReports: [
      {
        id: 'USG-901',
        campaignId: 'CMP-301',
        campaignTitle: 'Renovasi Perpustakaan SD Negeri 03 Poncokusumo',
        fundraiserName: 'Raka Pratama',
        reportType: 'Penggunaan Dana',
        amountUsedOrQty: 'Rp 4.000.000',
        submittedAt: '2026-12-11 17:00',
        summary: 'Pembelian papan kayu, cat tembok anti jamur, dan pemasangan 4 unit rak baca.',
        documentationLabel: 'Nota toko bangunan + 4 foto progres ruangan',
        verifiedByAdmin: true,
      },
      {
        id: 'USG-902',
        campaignId: 'CMP-301',
        campaignTitle: 'Renovasi Perpustakaan SD Negeri 03 Poncokusumo',
        fundraiserName: 'Raka Pratama',
        reportType: 'Penyaluran Barang',
        amountUsedOrQty: '120 buku bacaan',
        submittedAt: '2026-12-12 14:20',
        summary: 'Penyerahan buku tahap awal kepada pihak sekolah dan pencatatan inventaris perpustakaan.',
        documentationLabel: 'Berita acara serah terima sekolah',
        verifiedByAdmin: false,
      },
    ],
    notifications: [
      {
        id: 'NTF-01',
        title: '2 barang baru menunggu moderasi',
        detail: 'BRG-204 (Paket Buku SD) dan BRG-203 (Kursi Roda Lipat) perlu diperiksa sebelum tampil di katalog.',
        category: 'Moderasi',
        targetRoute: '/admin/barang/moderasi',
        createdAt: '2026-12-13 10:15',
        read: false,
      },
      {
        id: 'NTF-02',
        title: 'Pengajuan pencairan dana Rp 5.000.000',
        detail: 'WDR-401 dari Raka Pratama untuk campaign Renovasi Perpustakaan menunggu verifikasi.',
        category: 'Pencairan',
        targetRoute: '/admin/pencairan-dana',
        createdAt: '2026-12-13 09:50',
        read: false,
      },
      {
        id: 'NTF-03',
        title: 'Laporan sengketa permintaan REQ-500',
        detail: 'RPT-701 dilaporkan terkait kelengkapan charger pada penyerahan barang.',
        category: 'Laporan',
        targetRoute: '/admin/laporan-pengguna',
        createdAt: '2026-12-13 11:35',
        read: false,
      },
      {
        id: 'NTF-04',
        title: 'Campaign baru diajukan: Bantuan Logistik Banjir',
        detail: 'CMP-302 dari Komunitas Peduli Timur menunggu verifikasi Admin.',
        category: 'Campaign',
        targetRoute: '/admin/campaign',
        createdAt: '2026-12-13 08:20',
        read: false,
      },
      {
        id: 'NTF-05',
        title: '2 pengajuan penggalang dana menunggu verifikasi',
        detail: 'FND-102 (Raka Pratama) dan FND-101 (Siti Aminah) perlu diperiksa KTP serta rekeningnya.',
        category: 'Penggalang',
        targetRoute: '/admin/penggalang-dana',
        createdAt: '2026-12-13 14:05',
        read: false,
      },
      {
        id: 'NTF-06',
        title: 'Laporan penggunaan dana menunggu verifikasi',
        detail: 'USG-902 (Penyaluran 120 buku bacaan) belum diverifikasi Admin.',
        category: 'Transaksi',
        targetRoute: '/admin/transparansi',
        createdAt: '2026-12-12 14:20',
        read: true,
      },
      {
        id: 'NTF-07',
        title: 'Koneksi Midtrans Sandbox aktif',
        detail: 'Tidak ada gangguan webhook pada 24 jam terakhir.',
        category: 'Sistem',
        targetRoute: '/admin/pengaturan',
        createdAt: '2026-12-12 07:00',
        read: true,
      },
    ],
    activityLogs: [
      {
        id: 'LOG-003',
        adminName: 'Admin Utama DonDu',
        activityType: 'Penanganan Penarikan Dana',
        targetObject: 'WDR-400 (Renovasi Perpustakaan)',
        previousStatus: 'Processing',
        nextStatus: 'Completed',
        reason: 'Bukti transfer TRF-MND-20261209-771 tervalidasi.',
        timestamp: '2026-12-09 10:12',
      },
      {
        id: 'LOG-002',
        adminName: 'Admin Utama DonDu',
        activityType: 'Penolakan Barang',
        targetObject: 'BRG-199 (Pakaian Bekas Campur)',
        previousStatus: 'Pending',
        nextStatus: 'Rejected',
        reason: 'Foto tidak menampilkan kondisi tiap pakaian dan jumlah tidak terukur.',
        timestamp: '2026-12-06 13:20',
      },
      {
        id: 'LOG-001',
        adminName: 'Admin Utama DonDu',
        activityType: 'Penonaktifan Akun',
        targetObject: 'USR-004 (Bima Wijaya)',
        previousStatus: 'Aktif',
        nextStatus: 'Nonaktif',
        reason: 'Terindikasi mengunggah foto barang yang tidak sesuai kondisi asli.',
        timestamp: '2026-12-06 13:25',
      },
    ],
    profile: {
      name: 'Admin Utama DonDu',
      email: 'admin@dondu.id',
      roleLabel: 'Administrator Platform',
      phone: '0812-0000-9001',
      lastLoginAt: '2026-12-13 07:42',
    },
    settings: {
      platformName: 'Dondu: Money & Goods Donation Platform',
      platformDescription:
        'Platform donasi uang berbasis campaign dengan Midtrans dan marketplace donasi barang gratis antar pengguna.',
      contactEmail: 'halo@dondu.id',
      contactPhone: '0812-0000-9000',
      goodsModerationPolicy:
        'Semua unggahan barang diperiksa Admin sebelum tampil di katalog. Penolakan dan permintaan revisi wajib disertai alasan.',
      withdrawalPolicy:
        'Pencairan dana diverifikasi Admin, lalu bukti transfer diunggah sebelum status menjadi Completed.',
      reportHandlingPolicy:
        'Laporan ditangani maksimal 24 jam kerja. Setiap penyelesaian wajib menyimpan catatan dan tercatat di log aktivitas.',
      requireTwoFactor: true,
      sessionTimeoutMinutes: 30,
      allowedAdminEmails: 'admin@dondu.id, moderasi@dondu.id',
      midtransConnected: true,
      midtransMode: 'Sandbox',
      requireManualGoodsModeration: true,
      minWithdrawalAmount: 100000,
      autoMaskCitizenId: true,
      slaModerationHours: 24,
    },
  }
}

function loadStoredState(): AdminSimulationState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return createInitialState()
    const initial = createInitialState()
    const parsed = JSON.parse(raw) as Partial<AdminSimulationState>
    return {
      ...initial,
      ...parsed,
      profile: { ...initial.profile, ...(parsed.profile ?? {}) },
      settings: { ...initial.settings, ...(parsed.settings ?? {}) },
    }
  } catch {
    return createInitialState()
  }
}

interface AdminSimulationContextValue extends AdminSimulationState {
  viewStateOverride: ViewDataState
  setViewStateOverride: (state: ViewDataState) => void
  toasts: AdminToast[]
  dismissToast: (id: string) => void
  pushToast: (tone: AdminToast['tone'], message: string) => void
  moderateGoods: (
    itemId: string,
    nextStatus: GoodsModerationStatus,
    reason: string,
  ) => void
  deleteGoods: (itemId: string, reason: string) => void
  saveCategory: (payload: {
    id?: string
    type: 'Campaign' | 'Barang'
    name: string
    description: string
    active: boolean
  }) => void
  deleteCategory: (categoryId: string, reason: string) => Promise<void>
  setUserAccountStatus: (
    userId: string,
    nextStatus: UserAccountStatus,
    reason: string,
  ) => void
  decideFundraiserApp: (
    appId: string,
    status: Exclude<FundraiserAppStatus, 'Pending'>,
    note: string,
  ) => void
  moderateCampaign: (
    campaignId: string,
    nextStatus: CampaignStatus,
    note: string,
  ) => void
  resolveGoodsRequestDispute: (requestId: string, resolution: string) => void
  updateWithdrawalStatus: (
    withdrawalId: string,
    nextStatus: WithdrawalStatus,
    note: string,
    transferProofRef?: string,
  ) => void
  updateReportStatus: (
    reportId: string,
    nextStatus: ReportStatus,
    resolutionNote: string,
  ) => void
  verifyUsageReport: (usageId: string) => void
  markNotificationRead: (id: string) => void
  markAllNotificationsRead: () => void
  updateAdminProfile: (profile: Partial<AdminProfileState>) => void
  updateSystemSettings: (settings: AdminSystemSettings) => void
  resetSimulation: () => void
}

const AdminSimulationContext = createContext<AdminSimulationContextValue | null>(null)

export function AdminSimulationProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AdminSimulationState>(loadStoredState)
  const [viewStateOverride, setViewStateOverride] = useState<ViewDataState>('normal')
  const [toasts, setToasts] = useState<AdminToast[]>([])

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
    } catch {
      // Abaikan jika kuota penyimpanan lokal penuh.
    }
  }, [state])

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((item) => item.id !== id))
  }, [])

  const pushToast = useCallback((tone: AdminToast['tone'], message: string) => {
    const id = `TST-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`
    setToasts((prev) => [...prev, { id, tone, message }])
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((item) => item.id !== id))
    }, 4200)
  }, [])

  const makeLog = (
    adminName: string,
    activityType: ActivityLogEntry['activityType'],
    targetObject: string,
    reason: string,
    previousStatus?: string,
    nextStatus?: string,
  ): ActivityLogEntry => ({
    id: `LOG-${Date.now().toString().slice(-5)}`,
    adminName,
    activityType,
    targetObject,
    previousStatus,
    nextStatus,
    reason,
    timestamp: nowTimestamp(),
  })

  const moderateGoods = useCallback(
    (itemId: string, nextStatus: GoodsModerationStatus, reason: string) => {
      setState((prev) => {
        const target = prev.goods.find((item) => item.id === itemId)
        if (!target) return prev

        const typeMap: Record<GoodsModerationStatus, ActivityLogEntry['activityType']> = {
          Available: 'Persetujuan Barang',
          Rejected: 'Penolakan Barang',
          Revision: 'Permintaan Revisi Barang',
          Inactive: 'Penonaktifan Barang',
          Pending: 'Permintaan Revisi Barang',
          Archived: 'Penonaktifan Barang',
        }

        return {
          ...prev,
          goods: prev.goods.map((item) =>
            item.id === itemId
              ? { ...item, status: nextStatus, moderationNote: reason || item.moderationNote }
              : item,
          ),
          activityLogs: [
            makeLog(
              prev.profile.name,
              typeMap[nextStatus],
              `${target.id} (${target.name})`,
              reason || 'Memenuhi ketentuan moderasi DonDu.',
              target.status,
              nextStatus,
            ),
            ...prev.activityLogs,
          ],
        }
      })
      pushToast('success', `Status barang ${itemId} diperbarui menjadi ${nextStatus}.`)
    },
    [pushToast],
  )

  const deleteGoods = useCallback(
    (itemId: string, reason: string) => {
      setState((prev) => {
        const target = prev.goods.find((item) => item.id === itemId)
        if (!target) return prev

        return {
          ...prev,
          goods: prev.goods.filter((item) => item.id !== itemId),
          activityLogs: [
            makeLog(
              prev.profile.name,
              'Penghapusan Barang',
              `${target.id} (${target.name})`,
              reason,
              target.status,
              'Dihapus',
            ),
            ...prev.activityLogs,
          ],
        }
      })
      pushToast('info', `Barang ${itemId} telah dihapus dan dicatat di log aktivitas.`)
    },
    [pushToast],
  )

  const saveCategory = useCallback(
    (payload: {
      id?: string
      type: 'Campaign' | 'Barang'
      name: string
      description: string
      active: boolean
    }) => {
      setState((prev) => {
        const exists = payload.id
          ? prev.categories.find((cat) => cat.id === payload.id)
          : undefined
        const nextCategories = exists
          ? prev.categories.map((cat) =>
              cat.id === payload.id
                ? {
                    ...cat,
                    type: payload.type,
                    name: payload.name,
                    description: payload.description,
                    active: payload.active,
                    updatedAt: nowTimestamp().slice(0, 10),
                  }
                : cat,
            )
          : [
              ...prev.categories,
              {
                id: `CAT-${String(prev.categories.length + 1).padStart(2, '0')}`,
                type: payload.type,
                name: payload.name,
                description: payload.description,
                itemCount: 0,
                active: payload.active,
                updatedAt: nowTimestamp().slice(0, 10),
              },
            ]

        return {
          ...prev,
          categories: nextCategories,
          activityLogs: [
            makeLog(
              prev.profile.name,
              'Perubahan Kategori',
              `${payload.type}: ${payload.name}`,
              exists
                ? 'Pembaruan detail atau status kategori.'
                : `Penambahan kategori ${payload.type.toLowerCase()} baru.`,
            ),
            ...prev.activityLogs,
          ],
        }
      })
      pushToast('success', `Kategori "${payload.name}" berhasil disimpan.`)
    },
    [pushToast],
  )

  const deleteCategory = useCallback(
    async (categoryId: string, reason: string) => {
      // Simulasi penolakan 422: kategori yang masih dirujuk
      // (itemCount > 0) tidak dapat dihapus.
      const referenced = state.categories.find(
        (cat) => cat.id === categoryId && cat.itemCount > 0,
      )
      if (referenced) {
        const targetLabel = referenced.type === 'Campaign' ? 'campaign' : 'barang'
        throw new CategoryDeletionError(
          `Kategori "${referenced.name}" masih dipakai oleh ${referenced.itemCount} ${targetLabel}. Pindahkan atau arsipkan objek terkait terlebih dahulu, lalu coba hapus lagi.`,
        )
      }

      // Simulasi latensi jaringan agar UI menangani respons secara async.
      await new Promise((resolve) => setTimeout(resolve, 300))

      setState((prev) => {
        const target = prev.categories.find((cat) => cat.id === categoryId)
        if (!target) return prev
        return {
          ...prev,
          categories: prev.categories.filter((cat) => cat.id !== categoryId),
          activityLogs: [
            makeLog(prev.profile.name, 'Perubahan Kategori', target.name, reason, 'Aktif', 'Dihapus'),
            ...prev.activityLogs,
          ],
        }
      })
      pushToast('info', 'Kategori berhasil dihapus dan dicatat di log aktivitas.')
    },
    [state.categories, pushToast],
  )

  const setUserAccountStatus = useCallback(
    (userId: string, nextStatus: UserAccountStatus, reason: string) => {
      setState((prev) => {
        const target = prev.users.find((u) => u.id === userId)
        if (!target || target.status === nextStatus) return prev

        const logType: ActivityLogEntry['activityType'] =
          nextStatus === 'Diblokir'
            ? 'Pemblokiran Akun'
            : nextStatus === 'Nonaktif'
              ? 'Penonaktifan Akun'
              : 'Pengaktifan Akun'

        return {
          ...prev,
          users: prev.users.map((u) =>
            u.id === userId
              ? {
                  ...u,
                  status: nextStatus,
                  statusReason: reason,
                  statusHistory: [
                    ...(u.statusHistory ?? []),
                    {
                      status: nextStatus,
                      timestamp: nowTimestamp(),
                      note: reason,
                      by: prev.profile.name,
                    },
                  ],
                }
              : u,
          ),
          activityLogs: [
            makeLog(prev.profile.name, logType, `${target.id} (${target.name})`, reason, target.status, nextStatus),
            ...prev.activityLogs,
          ],
        }
      })
      pushToast('success', 'Status akun pengguna berhasil diperbarui.')
    },
    [pushToast],
  )

  const decideFundraiserApp = useCallback(
    (appId: string, status: Exclude<FundraiserAppStatus, 'Pending'>, note: string) => {
      setState((prev) => {
        const app = prev.fundraiserApps.find((item) => item.id === appId)
        if (!app) return prev
        return {
          ...prev,
          fundraiserApps: prev.fundraiserApps.map((item) =>
            item.id === appId
              ? {
                  ...item,
                  status,
                  adminNote: note,
                  statusHistory: [
                    ...item.statusHistory,
                    { status, timestamp: nowTimestamp(), note, by: prev.profile.name },
                  ],
                }
              : item,
          ),
          users: prev.users.map((u) =>
            u.id === app.userId ? { ...u, isFundraiser: status === 'Approved' } : u,
          ),
          activityLogs: [
            makeLog(
              prev.profile.name,
              'Verifikasi Penggalang',
              `${app.id} (${app.applicantName})`,
              note || 'Pengajuan penggalang diverifikasi.',
              app.status,
              status,
            ),
            ...prev.activityLogs,
          ],
        }
      })
      pushToast('success', `Pengajuan penggalang ${appId} ditandai ${status}.`)
    },
    [pushToast],
  )

  const moderateCampaign = useCallback(
    (campaignId: string, nextStatus: CampaignStatus, note: string) => {
      setState((prev) => {
        const cmp = prev.campaigns.find((item) => item.id === campaignId)
        if (!cmp) return prev

        const logType: ActivityLogEntry['activityType'] =
          nextStatus === 'Approved'
            ? 'Persetujuan Campaign'
            : nextStatus === 'Revision'
              ? 'Permintaan Revisi Campaign'
              : nextStatus === 'Inactive'
                ? 'Penonaktifan Campaign'
                : 'Penolakan Campaign'

        return {
          ...prev,
          campaigns: prev.campaigns.map((item) =>
            item.id === campaignId
              ? {
                  ...item,
                  status: nextStatus,
                  moderationNote: note,
                  statusHistory: [
                    ...item.statusHistory,
                    { status: nextStatus, timestamp: nowTimestamp(), note, by: prev.profile.name },
                  ],
                }
              : item,
          ),
          activityLogs: [
            makeLog(
              prev.profile.name,
              logType,
              `${cmp.id} (${cmp.title})`,
              note || 'Campaign memenuhi persyaratan publikasi.',
              cmp.status,
              nextStatus,
            ),
            ...prev.activityLogs,
          ],
        }
      })
      pushToast('success', `Campaign ${campaignId} diperbarui menjadi ${nextStatus}.`)
    },
    [pushToast],
  )

  const resolveGoodsRequestDispute = useCallback(
    (requestId: string, resolution: string) => {
      setState((prev) => {
        const req = prev.goodsRequests.find((item) => item.id === requestId)
        if (!req) return prev
        return {
          ...prev,
          goodsRequests: prev.goodsRequests.map((item) =>
            item.id === requestId
              ? {
                  ...item,
                  status: 'Completed',
                  adminResolution: resolution,
                  timeline: [
                    ...item.timeline,
                    {
                      status: 'Completed',
                      timestamp: nowTimestamp(),
                      note: `Penanganan Admin: ${resolution}`,
                    },
                  ],
                }
              : item,
          ),
          activityLogs: [
            makeLog(
              prev.profile.name,
              'Penanganan Sengketa Permintaan',
              `${req.id} (${req.itemName})`,
              resolution,
              req.status,
              'Completed',
            ),
            ...prev.activityLogs,
          ],
        }
      })
      pushToast('success', `Sengketa permintaan ${requestId} selesai ditangani.`)
    },
    [pushToast],
  )

  const updateWithdrawalStatus = useCallback(
    (
      withdrawalId: string,
      nextStatus: WithdrawalStatus,
      note: string,
      transferProofRef?: string,
    ) => {
      setState((prev) => {
        const wdr = prev.withdrawals.find((item) => item.id === withdrawalId)
        if (!wdr) return prev
        return {
          ...prev,
          withdrawals: prev.withdrawals.map((item) =>
            item.id === withdrawalId
              ? {
                  ...item,
                  status: nextStatus,
                  adminNote: note || item.adminNote,
                  transferProofRef: transferProofRef ?? item.transferProofRef,
                }
              : item,
          ),
          activityLogs: [
            makeLog(
              prev.profile.name,
              'Penanganan Penarikan Dana',
              `${wdr.id} (${wdr.fundraiserName})`,
              note || 'Proses verifikasi pencairan dana.',
              wdr.status,
              nextStatus,
            ),
            ...prev.activityLogs,
          ],
        }
      })
      pushToast('success', `Pengajuan penarikan ${withdrawalId} diubah ke ${nextStatus}.`)
    },
    [pushToast],
  )

  const updateReportStatus = useCallback(
    (reportId: string, nextStatus: ReportStatus, resolutionNote: string) => {
      setState((prev) => {
        const rpt = prev.reports.find((item) => item.id === reportId)
        if (!rpt) return prev
        return {
          ...prev,
          reports: prev.reports.map((item) =>
            item.id === reportId ? { ...item, status: nextStatus, resolutionNote } : item,
          ),
          activityLogs: [
            makeLog(
              prev.profile.name,
              'Penanganan Laporan',
              `${rpt.id} (${rpt.relatedObjectLabel})`,
              resolutionNote || 'Laporan diperiksa Admin.',
              rpt.status,
              nextStatus,
            ),
            ...prev.activityLogs,
          ],
        }
      })
      pushToast('success', `Laporan ${reportId} diperbarui menjadi ${nextStatus}.`)
    },
    [pushToast],
  )

  const verifyUsageReport = useCallback(
    (usageId: string) => {
      setState((prev) => ({
        ...prev,
        usageReports: prev.usageReports.map((item) =>
          item.id === usageId ? { ...item, verifiedByAdmin: true } : item,
        ),
        activityLogs: [
          makeLog(
            prev.profile.name,
            'Persetujuan Campaign',
            `Laporan Transparansi ${usageId}`,
            'Dokumentasi laporan penggunaan dana/barang diverifikasi.',
          ),
          ...prev.activityLogs,
        ],
      }))
      pushToast('success', `Laporan transparansi ${usageId} ditandai terverifikasi.`)
    },
    [pushToast],
  )

  const markNotificationRead = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => (n.id === id ? { ...n, read: true } : n)),
    }))
  }, [])

  const markAllNotificationsRead = useCallback(() => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => ({ ...n, read: true })),
    }))
    pushToast('info', 'Semua notifikasi Admin ditandai sudah dibaca.')
  }, [pushToast])

  const updateAdminProfile = useCallback(
    (profile: Partial<AdminProfileState>) => {
      setState((prev) => ({
        ...prev,
        profile: { ...prev.profile, ...profile },
      }))
      pushToast('success', 'Profil Admin berhasil diperbarui.')
    },
    [pushToast],
  )

  const updateSystemSettings = useCallback(
    (settings: AdminSystemSettings) => {
      setState((prev) => ({
        ...prev,
        settings,
        activityLogs: [
          makeLog(
            prev.profile.name,
            'Pengaturan Sistem',
            'Konfigurasi Platform',
            'Perubahan kebijakan moderasi dan batas penarikan dana.',
          ),
          ...prev.activityLogs,
        ],
      }))
      pushToast('success', 'Pengaturan sistem berhasil disimpan.')
    },
    [pushToast],
  )

  const resetSimulation = useCallback(() => {
    const fresh = createInitialState()
    setState(fresh)
    setViewStateOverride('normal')
    pushToast('info', 'Data simulasi MVP berhasil diatur ulang ke kondisi awal.')
  }, [pushToast])

  const value = useMemo<AdminSimulationContextValue>(
    () => ({
      ...state,
      viewStateOverride,
      setViewStateOverride,
      toasts,
      dismissToast,
      pushToast,
      moderateGoods,
      deleteGoods,
      saveCategory,
      deleteCategory,
      setUserAccountStatus,
      decideFundraiserApp,
      moderateCampaign,
      resolveGoodsRequestDispute,
      updateWithdrawalStatus,
      updateReportStatus,
      verifyUsageReport,
      markNotificationRead,
      markAllNotificationsRead,
      updateAdminProfile,
      updateSystemSettings,
      resetSimulation,
    }),
    [
      state,
      viewStateOverride,
      toasts,
      dismissToast,
      pushToast,
      moderateGoods,
      deleteGoods,
      saveCategory,
      deleteCategory,
      setUserAccountStatus,
      decideFundraiserApp,
      moderateCampaign,
      resolveGoodsRequestDispute,
      updateWithdrawalStatus,
      updateReportStatus,
      verifyUsageReport,
      markNotificationRead,
      markAllNotificationsRead,
      updateAdminProfile,
      updateSystemSettings,
      resetSimulation,
    ],
  )

  return (
    <AdminSimulationContext.Provider value={value}>
      {children}
    </AdminSimulationContext.Provider>
  )
}

export function useAdminSimulation(): AdminSimulationContextValue {
  const ctx = useContext(AdminSimulationContext)
  if (!ctx) {
    throw new Error('useAdminSimulation harus dipakai di dalam AdminSimulationProvider.')
  }
  return ctx
}
