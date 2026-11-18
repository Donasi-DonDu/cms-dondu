interface RegisterFormProps {
  onSubmit?: (data: {
    fullName: string;
    username: string;
    email: string;
  }) => void;
  onSwitchToLogin?: () => void;
}

export default function RegisterForm({
  onSubmit,
  onSwitchToLogin,
}: RegisterFormProps) {
  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const formData = new FormData(event.currentTarget);

    onSubmit?.({
      fullName: String(formData.get("fullName") ?? "").trim(),
      username: String(formData.get("username") ?? "").trim(),
      email: String(formData.get("email") ?? "").trim(),
    });
  };

  return (
    <div className="w-full">
      {/* Header */}
      <div className="mb-4">
        <h2 className="text-[28px] font-semibold leading-[34px] text-[#008F63]">
          Belum Punya Akun?
        </h2>

        <div className="mt-3 text-sm leading-[22px] text-[#171717]">
          <p className="font-bold">Mulai langkah pertamamu untuk berbagi.</p>

          <p>
            Daftar di Dondu dan dapatkan akses untuk menemukan campaign,
            memberikan donasi uang maupun barang, serta memantau riwayat
            donasimu.
          </p>
        </div>
      </div>

      {/* Register Form */}
      <form onSubmit={handleSubmit}>
        <div className="space-y-4">
          {/* Nama Lengkap */}
          <div>
            <label
              htmlFor="register-fullname"
              className="mb-1.5 block text-[11px] font-normal uppercase leading-4 text-[#858585]"
            >
              Nama Lengkap
            </label>

            <input
              id="register-fullname"
              name="fullName"
              type="text"
              autoComplete="name"
              required
              className="h-10 w-full rounded-[9px] border border-[#AFAFAF] bg-white px-3 text-sm text-[#171717] outline-none focus:border-[#008F63]"
            />
          </div>

          {/* Username */}
          <div>
            <label
              htmlFor="register-username"
              className="mb-1.5 block text-[11px] font-normal uppercase leading-4 text-[#858585]"
            >
              Username
            </label>

            <input
              id="register-username"
              name="username"
              type="text"
              autoComplete="username"
              required
              className="h-10 w-full rounded-[9px] border border-[#AFAFAF] bg-white px-3 text-sm text-[#171717] outline-none focus:border-[#008F63]"
            />
          </div>

          {/* Alamat Email */}
          <div>
            <label
              htmlFor="register-email"
              className="mb-1.5 block text-[11px] font-normal uppercase leading-4 text-[#858585]"
            >
              Alamat Email
            </label>

            <input
              id="register-email"
              name="email"
              type="email"
              autoComplete="email"
              required
              className="h-10 w-full rounded-[9px] border border-[#AFAFAF] bg-white px-3 text-sm text-[#171717] outline-none focus:border-[#008F63]"
            />
          </div>
        </div>

        {/* Submit Button */}
        <button
          type="submit"
          className="mt-9 h-10 w-full rounded-[9px] bg-[#008F63] text-[13px] font-semibold text-white transition-colors hover:bg-[#007A54]"
        >
          Konfirmasi
        </button>
      </form>

      {/* Login Link */}
      <p className="mt-4 text-center text-[13px] leading-5 text-[#171717]">
        Sudah Memiliki akun?
        <button
          type="button"
          onClick={onSwitchToLogin}
          className="ml-8 font-semibold text-[#008F63]"
        >
          Masuk
        </button>
      </p>

      {/* Disclaimer */}
      <p className="mt-4 text-center text-[10px] leading-[14px] text-[#999999]">
        Dengan mendaftar di Dondu, kamu menyetujui kebijakan privasi dan
        ketentuan layanan yang berlaku.
      </p>
    </div>
  );
}
