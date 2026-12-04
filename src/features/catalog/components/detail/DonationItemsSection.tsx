import { Icon } from "@/features/landing/components/shared/Icon";
import { DetailSectionTitle } from "./DetailSectionTitle";
import { DONATION_ITEMS } from "@/features/catalog/data/detail";

export function DonationItemsSection() {
  return (
    <section>
      <DetailSectionTitle
        title="Barang yang Dapat Didonasikan"
        subtitle="Pilih barang yang sesuai dengan kebutuhan campaign. Pastikan barang memenuhi ketentuan sebelum diserahkan ke lokasi penerimaan."
      />

      <div className="grid gap-3 sm:grid-cols-2">
        {DONATION_ITEMS.map((item) => (
          <article
            key={item.name}
            className="rounded-2xl border border-line bg-white p-4"
          >
            <div className="flex items-center gap-2.5">
              <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-brand-50 text-brand-500">
                <Icon name="package" size={17} />
              </span>
              <h3 className="text-[13px] font-semibold text-ink">
                {item.name}
              </h3>
            </div>

            <p className="mt-2.5 text-[11.5px] leading-relaxed text-muted">
              {item.description}
            </p>
            <p className="mt-1.5 text-[11.5px] leading-relaxed text-ink/70">
              {item.note}
            </p>

            <div className="mt-2.5 flex flex-wrap gap-1.5">
              {item.tags.map((tag) => (
                <span
                  key={tag}
                  className="rounded-full bg-soft px-2.5 py-1 text-[10px] text-muted"
                >
                  {tag}
                </span>
              ))}
            </div>
          </article>
        ))}
      </div>

      <div className="mt-3 rounded-xl border border-[#f0b5ae] bg-[#fff7f6] px-4 py-3">
        <p className="text-[12px] font-semibold text-[#d65d51]">
          Barang yang tidak dapat diterima
        </p>
        <p className="mt-1 text-[11.5px] leading-relaxed text-[#a66c65]">
          Barang rusak, kedaluwarsa, kemasan terbuka, pakaian yang tidak layak
          pakai, barang berbahaya, atau barang yang tidak tercantum dalam
          kebutuhan campaign.
        </p>
      </div>
    </section>
  );
}
