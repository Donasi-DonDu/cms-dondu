import { AccountShell } from "@/features/account/components/AccountShell";
import { ScrollReveal } from "@/shared/components/ui/ScrollReveal";
import { getStoredAuthUser } from "@/shared/lib/auth";

interface ProfileField {
  label: string;
  value: string;
  isHighlighted?: boolean;
}

/** Halaman informasi profil akun pendonasi. */
export default function ProfilePage() {
  const user = getStoredAuthUser();

  const fields: ProfileField[] = [
    {
      label: "NAMA LENGKAP",
      value: user?.name ?? "Ani Rahmawati",
    },
    {
      label: "STATUS AKUN",
      value: "Terverifikasi",
      isHighlighted: true,
    },
    {
      label: "EMAIL",
      value: user?.email ?? "yourmail@gmail.com",
    },
    {
      label: "PERAN",
      value: user?.is_fundraiser ? "Penggalang Dana" : "Pendonasi",
    },
    {
      label: "NOMOR TELEPON",
      value: user?.phone ?? "0888-8888-8888",
    },
    {
      label: "BERGABUNG SEJAK",
      value: user?.created_at ?? "1 Januari 2026",
    },
  ];

  return (
    <AccountShell activeTab="profile">
      <section aria-labelledby="profile-heading">
        <h2
          id="profile-heading"
          className="text-[18px] font-semibold text-black"
        >
          Informasi Akun
        </h2>
        <p className="mt-1 text-[14px] text-black/80">
          Informasi identitas dan status akun pendonasi.
        </p>

        <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2 lg:gap-x-8 lg:gap-y-5">
          {fields.map((field) => (
            <div
              key={field.label}
              className="flex min-h-[70px] flex-col justify-center rounded-[10px] border border-black/35 bg-white px-5 py-3.5 transition-all duration-250 ease-out hover:-translate-y-0.5 hover:border-brand-500/60 hover:shadow-[0_8px_20px_-12px_rgba(6,134,93,0.35)] motion-reduce:transition-none motion-reduce:hover:translate-y-0"
            >
              <span className="text-[11px] font-medium tracking-wide text-black/55 uppercase">
                {field.label}
              </span>
              {field.isHighlighted ? (
                <span className="mt-0.5 inline-flex items-center gap-2 text-[14px] font-semibold text-[#06865D]">
                  <span
                    className="relative flex h-2.5 w-2.5 shrink-0"
                    aria-hidden="true"
                  >
                    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#06865D]/45 motion-reduce:animate-none" />
                    <span className="relative inline-flex h-2.5 w-2.5 animate-pulse rounded-full bg-[#06865D] ring-2 ring-[#06865D]/20 motion-reduce:animate-none" />
                  </span>
                  {field.value}
                </span>
              ) : (
                <span className="mt-0.5 text-[14px] font-medium text-black">
                  {field.value}
                </span>
              )}
            </div>
          ))}
        </div>

        <ScrollReveal direction="up" delayMs={120} className="mt-6">
          <p className="text-[12px] leading-relaxed text-black/50">
            Data akun hanya dapat diubah melalui proses verifikasi. Perubahan
            email atau nomor telepon akan memerlukan konfirmasi ulang.
          </p>
        </ScrollReveal>
      </section>
    </AccountShell>
  );
}
