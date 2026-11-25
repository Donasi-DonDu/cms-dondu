
import { useState } from "react";
import { Link, Navigate, useParams } from "react-router-dom";

import { SiteNavbar } from "@/components/layout/SiteNavbar";
import { SiteFooter } from "@/components/layout/SiteFooter";

import { Icon } from "@/features/landing/components/shared/Icon";
import { CATALOG_ITEMS } from "@/features/catalog/data/catalog";

import {
  formatNumber,
  formatRupiah,
  progressPercent,
} from "@/features/landing/components/shared/format";

/* -------------------------------------------------------------------------- */
/* DATA DUMMY                                                                 */
/* -------------------------------------------------------------------------- */

const DONATION_ITEMS = [
  {
    name: "Makanan Instan",
    description: "Contoh: mi instan, makanan kemasan",
    tags: ["Min. 1 kardus", "Kemasan utuh", "Belum kedaluwarsa"],
  },
  {
    name: "Minuman",
    description: "Contoh: air mineral, minuman kemasan",
    tags: ["Min. 1 kardus", "Kemasan utuh", "Belum kedaluwarsa"],
  },
  {
    name: "Pakaian",
    description: "Contoh: baju dan pakaian layak pakai",
    tags: ["Min. 1 pcs", "Bersih", "Layak pakai"],
  },
  {
    name: "Kebutuhan Kebersihan",
    description: "Contoh: sabun, sampo, pasta gigi",
    tags: ["Min. 1 kardus", "Kemasan utuh", "Belum kedaluwarsa"],
  },
];

const LOCATIONS = [
  {
    name: "Posko Arktula — Probolinggo",
    address: "Jl. Contoh No. 12, RT 01 RW 02",
    time: "Senin–Minggu · 08.00–17.00 WIB",
  },
  {
    name: "Posko Arktula — Probolinggo",
    address: "Jl. Contoh No. 24, RT 02 RW 03",
    time: "Senin–Minggu · 08.00–17.00 WIB",
  },
  {
    name: "Posko Arktula — Probolinggo",
    address: "Jl. Contoh No. 35, RT 03 RW 04",
    time: "Senin–Minggu · 08.00–17.00 WIB",
  },
];

const ACTIVITIES = [
  {
    name: "Ari Rahmawati",
    text: "telah mendonasikan uang sebesar Rp 250.000 untuk campaign ini.",
    date: "24 Nov 2026 · 15.30 WIB",
  },
  {
    name: "Dimas Pratama",
    text: "telah mendonasikan 2 kardus mi instan ke Posko Arktula — Probolinggo.",
    date: "24 Nov 2026 · 14.15 WIB",
  },
  {
    name: "Ari Rahmawati",
    text: "telah mendonasikan uang sebesar Rp 250.000 untuk campaign ini.",
    date: "24 Nov 2026 · 12.30 WIB",
  },
  {
    name: "Dimas Pratama",
    text: "telah mendonasikan 2 kardus mi instan ke Posko Arktula — Probolinggo.",
    date: "24 Nov 2026 · 10.15 WIB",
  },
];

const FUND_HISTORY = [
  {
    title: "Pencairan dana tahap 1",
    description:
      "Rp 250.000.000 dicairkan untuk memenuhi kebutuhan masyarakat dan penanganan pengungsi.",
    amount: "Rp 250.000.000",
    date: "18 Nov 2026 · 10.24 WIB",
  },
  {
    title: "Dana disalurkan ke kebutuhan campaign",
    description:
      "Dana digunakan untuk memenuhi kebutuhan serta logistik pengungsi.",
    amount: "Rp 50.000.000",
    date: "20 Nov 2026 · 10.24 WIB",
  },
  {
    title: "Pencairan dana tahap 2",
    description:
      "Dana kembali disalurkan untuk kebutuhan di lokasi terdampak.",
    amount: "Rp 75.000.000",
    date: "24 Nov 2026 · 10.24 WIB",
  },
];

const GOODS_HISTORY = [
  {
    title: "Donasi barang diterima",
    description:
      "12 kardus makanan instan diterima di Posko Arktula — Probolinggo.",
    date: "18 Nov 2026 · 10.24 WIB",
  },
  {
    title: "Donasi barang diverifikasi",
    description:
      "Barang diperiksa dan dinyatakan sesuai dengan ketentuan kebutuhan campaign.",
    date: "18 Nov 2026 · 10.24 WIB",
  },
];

/* -------------------------------------------------------------------------- */
/* SHARED SECTION TITLE                                                       */
/* -------------------------------------------------------------------------- */

function SectionTitle({
  title,
  subtitle,
}: {
  title: string;
  subtitle?: string;
}) {
  return (
    <div className="mb-3">
      <h2 className="text-[12px] font-semibold text-[#202820]">
        {title}
      </h2>

      {subtitle && (
        <p className="mt-1 text-[9px] leading-relaxed italic text-[#858d87]">
          {subtitle}
        </p>
      )}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* HISTORY ITEM                                                               */
/* -------------------------------------------------------------------------- */

function HistoryCard({
  title,
  description,
  date,
  amount,
  status = "Berhasil diproses",
}: {
  title: string;
  description: string;
  date: string;
  amount?: string;
  status?: string;
}) {
  return (
    <div className="flex gap-3">
      <span className="mt-[3px] grid size-[9px] shrink-0 place-items-center rounded-full bg-[#07875e]">
        <span className="size-[3px] rounded-full bg-white" />
      </span>

      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-start justify-between gap-x-2 gap-y-1">
          <p className="text-[9px] font-medium text-[#26332c]">
            {title}
          </p>

          <span className="text-[7px] text-[#9aa19c]">
            {date}
          </span>
        </div>

        <p className="mt-1 text-[8px] leading-[1.6] text-[#929a94]">
          {description}
        </p>

        {amount && (
          <p className="mt-1 text-[8px] font-semibold text-[#07875e]">
            {amount}
          </p>
        )}

        <span className="mt-2 inline-flex items-center gap-1 rounded-full border border-[#c9e8d8] bg-[#f2faf5] px-2 py-[3px] text-[7px] text-[#07875e]">
          <Icon name="check-circle" size={9} />
          {status}
        </span>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* DETAIL CATALOG PAGE                                                        */
/* -------------------------------------------------------------------------- */

export default function DetailCatalogPage() {
  const { id } = useParams<{ id: string }>();

  const [query, setQuery] = useState("");
  const [isSaved, setIsSaved] = useState(false);
  const [comment, setComment] = useState("");
  const [comments, setComments] = useState<string[]>([]);

  const campaign = CATALOG_ITEMS.find((item) => item.id === id);

  if (!campaign) {
    return <Navigate to="/katalog" replace />;
  }

  const percent = progressPercent(
    campaign.raised,
    campaign.target,
  );

  const relatedCampaigns = CATALOG_ITEMS.filter(
    (item) => item.id !== campaign.id,
  ).slice(0, 3);

  const handleComment = () => {
    const value = comment.trim();

    if (!value) return;

    setComments((current) => [...current, value]);
    setComment("");
  };

  const handleDonate = () => {
    window.location.href = "/login";
  };

  return (
    <div className="min-h-screen bg-[#fafafa]">
      {/* HEADER PUBLIC */}
      <SiteNavbar
        containerClassName="container-x"
        query={query}
        onQueryChange={setQuery}
      />

      <main className="container-x pt-7 pb-24 lg:pt-8 lg:pb-[170px]">
        {/* BREADCRUMB */}
        <div className="mb-6 flex flex-wrap items-center gap-2 text-[9px] text-[#7c847e]">
          <Link to="/" className="transition hover:text-[#07875e]">
            Beranda
          </Link>

          <Icon name="chevron-right" size={10} />

          <Link
            to="/katalog"
            className="transition hover:text-[#07875e]"
          >
            Katalog Donasi
          </Link>

          <Icon name="chevron-right" size={10} />

          <span className="font-medium text-[#07875e]">
            Detail Campaign
          </span>
        </div>

        {/* ---------------------------------------------------------------- */}
        {/* HERO CAMPAIGN                                                    */}
        {/* ---------------------------------------------------------------- */}

        <section className="grid items-start gap-6 lg:grid-cols-[minmax(0,1.2fr)_minmax(280px,0.8fr)] lg:gap-8">
          {/* INFORMASI CAMPAIGN */}
          <div className="order-2 min-w-0 lg:order-1">
            <div className="mb-4 flex flex-wrap gap-2">
              <span className="rounded-full bg-[#e5f3ed] px-3 py-[6px] text-[8px] font-medium text-[#07875e]">
                {campaign.category}
              </span>

              <span className="rounded-full bg-[#e5f3ed] px-3 py-[6px] text-[8px] font-medium text-[#07875e]">
                {campaign.tags[1] ?? "Campaign Donasi"}
              </span>
            </div>

            <h1 className="max-w-[480px] text-[24px] leading-[1.27] font-bold text-[#151d18] sm:text-[28px]">
              {campaign.title}
            </h1>

            <p className="mt-3 max-w-[490px] text-[9px] leading-[1.9] text-[#68736c]">
              {campaign.excerpt}
            </p>

            <div className="mt-3 flex items-center gap-2">
              <span className="grid size-5 place-items-center rounded-full bg-[#e5f3ed] text-[#07875e]">
                <Icon name="badge-check" size={12} />
              </span>

              <span className="text-[8px] text-[#929a94]">
                {campaign.organizer}
              </span>
            </div>

            {/* INFORMASI LOKASI DAN BATAS DONASI */}
            <div className="mt-4 grid grid-cols-3 gap-2 rounded-xl bg-[#e4f0eb] px-3 py-3 sm:px-4">
              <div className="min-w-0">
                <p className="text-[8px] text-[#84918a]">
                  Lokasi
                </p>

                <p className="mt-1 text-[9px] leading-relaxed font-medium text-[#35443b]">
                  {campaign.location}
                </p>
              </div>

              <div className="min-w-0">
                <p className="text-[8px] text-[#84918a]">
                  Batas Donasi
                </p>

                <p className="mt-1 text-[9px] leading-relaxed font-medium text-[#35443b]">
                  17 November 2026
                </p>
              </div>

              <div className="min-w-0">
                <p className="text-[8px] text-[#84918a]">
                  Status Donasi
                </p>

                <p className="mt-1 text-[9px] font-medium text-[#07875e]">
                  Aktif
                </p>
              </div>
            </div>
          </div>

          {/* KARTU DONASI */}
          <div className="order-1 min-w-0 overflow-hidden rounded-xl border border-[#e4e8e5] bg-white shadow-[0_2px_3px_rgba(0,0,0,0.12)] lg:order-2">
            <img
              src={campaign.image}
              alt={campaign.imageAlt}
              className="aspect-[16/9] w-full object-cover"
            />

            <div className="p-4">
              <p className="text-[9px] font-medium text-[#26332c]">
                Perkembangan Donasi
              </p>

              <div className="mt-3 flex items-center justify-between gap-2">
                <span className="text-[11px] font-bold text-[#07875e]">
                  {formatRupiah(campaign.raised)}
                </span>

                <span className="text-[8px] text-[#78827b]">
                  {percent}% dari {formatRupiah(campaign.target)}
                </span>
              </div>

              <div className="mt-2 h-[5px] overflow-hidden rounded-full bg-[#e8eeea]">
                <div
                  className="h-full rounded-full bg-[#07875e]"
                  style={{ width: `${percent}%` }}
                />
              </div>

              <button
                type="button"
                onClick={handleDonate}
                className="mt-4 h-8 w-full rounded-full bg-[#07875e] text-[9px] font-semibold text-white transition hover:bg-[#06734f]"
              >
                Donasi Sekarang
              </button>

              <button
                type="button"
                onClick={() => setIsSaved((current) => !current)}
                className={[
                  "mt-2 flex h-8 w-full items-center justify-center gap-2 rounded-full border text-[9px] font-medium transition",
                  isSaved
                    ? "border-[#07875e] bg-[#eaf6f0] text-[#07875e]"
                    : "border-[#9bcab5] text-[#07875e] hover:bg-[#f0f8f4]",
                ].join(" ")}
              >
                <Icon
                  name="bookmark"
                  size={12}
                  fill={isSaved ? "currentColor" : "none"}
                />

                {isSaved
                  ? "Campaign Tersimpan"
                  : "Simpan Campaign"}
              </button>

              <p className="mt-3 text-center text-[8px] text-[#7d857f]">
                {campaign.daysLeft} Hari Tersisa
                {" · "}
                {formatNumber(campaign.donors)} Pendonasi
              </p>
            </div>
          </div>
        </section>

        {/* ---------------------------------------------------------------- */}
        {/* TENTANG CAMPAIGN                                                */}
        {/* ---------------------------------------------------------------- */}

        <section className="mt-6 rounded-xl border border-[#e1e5e2] bg-white px-4 py-4 shadow-[0_2px_2px_rgba(0,0,0,0.12)] sm:px-5">
          <SectionTitle title="Tentang Campaign" />

          <div className="space-y-1.5 text-[8px] leading-[1.9] text-[#66716a]">
            <p>
              {campaign.excerpt}
            </p>

            <p>
              Penggalangan ini dibuat untuk membantu memenuhi kebutuhan
              masyarakat yang terdampak. Bantuan yang terkumpul akan
              digunakan sesuai kebutuhan yang telah diinformasikan oleh
              penggalang dana dan diperbarui melalui laporan campaign.
            </p>

            <p>
              Pendistribusian dapat dilakukan dalam bentuk uang maupun
              barang. Untuk donasi barang, jenis dan ketentuan penerimaan
              mengikuti kebutuhan campaign agar bantuan yang diberikan
              benar-benar dapat digunakan.
            </p>
          </div>
        </section>

        {/* ---------------------------------------------------------------- */}
        {/* BARANG DONASI DAN LOKASI                                         */}
        {/* ---------------------------------------------------------------- */}

        <section className="mt-7 grid items-start gap-6 lg:grid-cols-[minmax(0,1.2fr)_minmax(280px,0.8fr)] lg:gap-8">
          {/* BARANG YANG DAPAT DIDONASIKAN */}
          <div className="min-w-0">
            <SectionTitle
              title="Barang yang Dapat Didonasikan"
              subtitle="Pilih barang yang sesuai dengan kebutuhan campaign. Pastikan barang memenuhi ketentuan sebelum diserahkan ke lokasi penerimaan."
            />

            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              {DONATION_ITEMS.map((item) => (
                <div
                  key={item.name}
                  className="min-w-0 rounded-xl border border-[#dedede] bg-white p-3"
                >
                  <div className="flex items-center gap-2">
                    <span className="grid size-7 shrink-0 place-items-center rounded-lg bg-[#e7f4ed] text-[#07875e]">
                      <Icon name="package" size={14} />
                    </span>

                    <p className="text-[9px] font-semibold text-[#26332c]">
                      {item.name}
                    </p>
                  </div>

                  <p className="mt-2 text-[8px] leading-relaxed text-[#7b857e]">
                    {item.description}
                  </p>

                  <div className="mt-2 flex flex-wrap gap-1">
                    {item.tags.map((tag) => (
                      <span
                        key={tag}
                        className="rounded-full bg-[#f1f5f2] px-2 py-1 text-[7px] text-[#78827b]"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>

            {/* PERINGATAN BARANG */}
            <div className="mt-2.5 rounded-lg border border-[#f0b5ae] bg-[#fff7f6] px-3 py-2.5">
              <p className="text-[8px] font-semibold text-[#d65d51]">
                Barang yang tidak dapat diterima
              </p>

              <p className="mt-1 text-[8px] leading-[1.7] text-[#a66c65]">
                Barang rusak, kedaluwarsa, kemasan terbuka, pakaian
                yang tidak layak pakai, barang berbahaya, atau barang
                yang tidak tercantum dalam kebutuhan campaign.
              </p>
            </div>
          </div>

          {/* LOKASI PENYERAHAN */}
          <div className="min-w-0 rounded-xl border border-[#dedede] bg-white p-4 shadow-[0_1px_2px_rgba(0,0,0,0.06)]">
            <SectionTitle
              title="Lokasi Penyerahan"
              subtitle="Lihat lokasi penyerahan yang tersedia di tempatmu."
            />

            <div className="grid gap-2.5">
              {LOCATIONS.map((location, index) => (
                <div
                  key={`${location.address}-${index}`}
                  className="rounded-xl border border-[#dedede] px-3 py-3"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <p className="text-[8px] font-semibold text-[#26332c]">
                        {location.name}
                      </p>

                      <p className="mt-1 text-[7px] text-[#929a94]">
                        {location.address}
                      </p>

                      <p className="mt-1 text-[7px] text-[#929a94]">
                        {location.time}
                      </p>
                    </div>

                    <span className="shrink-0 text-[7px] font-semibold text-[#07875e]">
                      TERDEKAT
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ---------------------------------------------------------------- */}
        {/* AKTIVITAS, KOMENTAR, DAN RIWAYAT                                 */}
        {/* ---------------------------------------------------------------- */}

        <section className="mt-7 grid items-start gap-6 lg:grid-cols-[minmax(0,1.2fr)_minmax(280px,0.8fr)] lg:gap-8">
          {/* KOLOM KIRI */}
          <div className="min-w-0">
            {/* AKTIVITAS DONASI */}
            <div>
              <SectionTitle
                title="Aktivitas Donasi"
                subtitle="Aktivitas donasi terbaru dari para pendonasi."
              />

              <div className="rounded-xl border border-[#dedede] bg-white px-4 py-4">
                <div className="grid gap-3.5">
                  {ACTIVITIES.map((activity, index) => (
                    <div
                      key={`${activity.name}-${index}`}
                      className="flex items-start gap-2.5"
                    >
                      <span className="grid size-6 shrink-0 place-items-center rounded-full bg-[#e8f3ed] text-[8px] font-semibold text-[#07875e]">
                        {activity.name
                          .split(" ")
                          .map((word) => word[0])
                          .slice(0, 2)
                          .join("")}
                      </span>

                      <div className="min-w-0 flex-1">
                        <p className="text-[8px] leading-[1.7] text-[#566159]">
                          <span className="font-semibold text-[#26332c]">
                            {activity.name}
                          </span>{" "}
                          {activity.text}
                        </p>

                        <p className="mt-1 text-[7px] text-[#9aa19c]">
                          {activity.date}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* KOMENTAR */}
            <div className="mt-6">
              <h2 className="mb-3 text-[11px] font-semibold text-[#202820]">
                Komentar ({comments.length})
              </h2>

              <form
                onSubmit={(event) => {
                  event.preventDefault();
                  handleComment();
                }}
                className="flex items-center gap-3"
              >
                <span className="grid size-6 shrink-0 place-items-center rounded-full bg-[#e5e7e6] text-[#a0a5a2]">
                  <Icon name="user-round" size={17} />
                </span>

                <div className="flex h-[25px] min-w-0 flex-1 items-center rounded-full border border-[#8ec6ad] bg-white px-3">
                  <input
                    type="text"
                    value={comment}
                    onChange={(event) => setComment(event.target.value)}
                    placeholder="Tulis Dukunganmu disini"
                    className="min-w-0 flex-1 bg-transparent text-[9px] text-[#26332c] outline-none placeholder:text-[#a5ada7]"
                  />

                  <button
                    type="submit"
                    aria-label="Kirim komentar"
                    className="ml-2 grid size-5 shrink-0 place-items-center text-[#07875e] transition hover:text-[#056b4b]"
                  >
                    <Icon name="send" size={15} />
                  </button>
                </div>
              </form>

              {/* AREA DAFTAR KOMENTAR */}
              <div className="mt-3 min-h-[158px] rounded-[10px] border border-[#c9ceca] bg-transparent p-4">
                {comments.length > 0 && (
                  <div className="grid gap-3">
                    {comments.map((item, index) => (
                      <div
                        key={`${item}-${index}`}
                        className="flex items-start gap-2"
                      >
                        <span className="grid size-6 shrink-0 place-items-center rounded-full bg-[#e8f3ed] text-[#07875e]">
                          <Icon name="user-round" size={12} />
                        </span>

                        <p className="pt-1 text-[9px] leading-relaxed text-[#566159]">
                          {item}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* KOLOM KANAN */}
          <div className="grid min-w-0 gap-4">
            {/* RIWAYAT PENYALURAN DANA */}
            <div className="rounded-[16px] border border-[#dedede] bg-white px-4 py-4 shadow-[0_1px_2px_rgba(0,0,0,0.06)] sm:px-5">
              <h2 className="mb-5 text-[11px] font-semibold text-[#202820]">
                Riwayat Penyaluran Dana
              </h2>

              <div className="grid gap-4">
                {FUND_HISTORY.map((item, index) => (
                  <HistoryCard
                    key={`${item.title}-${index}`}
                    {...item}
                  />
                ))}
              </div>
            </div>

            {/* RIWAYAT DONASI BARANG */}
            <div className="rounded-[16px] border border-[#dedede] bg-white px-4 py-4 shadow-[0_1px_2px_rgba(0,0,0,0.06)] sm:px-5">
              <h2 className="mb-5 text-[11px] font-semibold text-[#202820]">
                Riwayat Donasi Barang
              </h2>

              <div className="grid gap-4">
                {GOODS_HISTORY.map((item, index) => (
                  <HistoryCard
                    key={`${item.title}-${index}`}
                    {...item}
                  />
                ))}
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* ------------------------------------------------------------------ */}
      {/* CAMPAIGN LAIN                                                      */}
      {/* ------------------------------------------------------------------ */}

      <section className="overflow-hidden bg-[#07875e] py-9 text-white sm:py-10">
        <div className="container-x">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 className="text-[17px] font-semibold sm:text-[19px]">
                Campaign Lain yang Bisa Kamu Dukung
              </h2>

              <p className="mt-1 text-[9px] text-white/80 sm:text-[10px]">
                Temukan campaign lain dengan kebutuhan yang berbeda.
              </p>
            </div>

            <Link
              to="/katalog"
              className="inline-flex items-center gap-2 text-[9px] font-medium text-white transition hover:text-white/70"
            >
              Lihat Lainnya
              <Icon name="arrow-right" size={12} />
            </Link>
          </div>
        </div>

        {/* CAMPAIGN HORIZONTAL */}
        <div className="mt-6 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          <div className="flex w-max gap-5 px-4 sm:gap-6">
            {relatedCampaigns.map((item) => (
              <Link
                key={item.id}
                to={`/katalog/${item.id}`}
                className="group relative flex h-[190px] w-[300px] shrink-0 items-end overflow-hidden rounded-xl bg-[#245b49] sm:h-[210px] sm:w-[368px]"
              >
                <img
                  src={item.image}
                  alt={item.imageAlt}
                  className="absolute inset-0 size-full object-cover opacity-70 transition duration-500 group-hover:scale-105"
                />

                <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-transparent" />

                <div className="relative z-10 w-full p-4 sm:p-5">
                  <div className="mb-2 flex flex-wrap gap-1.5">
                    {item.tags.slice(0, 2).map((tag) => (
                      <span
                        key={tag}
                        className="rounded-full border border-white/50 px-2 py-1 text-[7px] text-white"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>

                  <h3 className="line-clamp-2 text-[13px] leading-snug font-semibold text-white sm:text-[16px]">
                    {item.title}
                  </h3>

                  <span className="mt-3 inline-flex items-center gap-1 text-[8px] text-white">
                    Baca Selengkapnya
                    <Icon name="arrow-right" size={10} />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* FOOTER PUBLIC */}
      <SiteFooter containerClassName="container-x" />
    </div>
  );
}
