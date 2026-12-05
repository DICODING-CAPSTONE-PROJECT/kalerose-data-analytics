import * as React from "react";
import { motion } from "framer-motion";
import { Eye, EyeOff, LockKeyhole, Mail, Flower2 } from "lucide-react";
import { ImageSlider } from "./image-slider";

const images = [
  "https://images.unsplash.com/photo-1490750967868-88aa4486c946?w=1200&q=85",
  "https://images.unsplash.com/photo-1525310072745-f49212b5ac6d?w=1200&q=85",
  "https://images.unsplash.com/photo-1487530811176-3780de880c2d?w=1200&q=85",
];

export function KaleroseLogin({ onLogin }: {
  onLogin?: (email: string, password: string, signal: AbortSignal) => Promise<void>;
} = {}) {
  const [showPassword, setShowPassword] = React.useState(false);
  const [error, setError] = React.useState("");
  const [loading, setLoading] = React.useState(false);
  const request = React.useRef<AbortController | null>(null);
  React.useEffect(() => () => request.current?.abort(), []);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!onLogin) {
      window.dispatchEvent(new Event("kalerose-demo-login"));
      return;
    }
    if (request.current) return;
    const form = new FormData(event.currentTarget);
    const controller = new AbortController();
    request.current = controller;
    setLoading(true);
    setError("");
    try {
      await onLogin(String(form.get("email")).trim(), String(form.get("password")), controller.signal);
    } catch (cause) {
      if (!controller.signal.aborted) setError(cause instanceof Error ? cause.message : "Login API gagal.");
    } finally {
      request.current = null;
      if (!controller.signal.aborted) setLoading(false);
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#F6F0EB] p-4 md:p-8">
      <motion.div
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="grid min-h-[650px] w-full max-w-6xl overflow-hidden rounded-[28px] bg-[#FFFCF9] shadow-[0_24px_90px_rgba(83,51,47,0.12)] lg:grid-cols-2"
      >
        <div className="hidden min-h-[650px] lg:block">
          <ImageSlider images={images} />
        </div>

        <div className="flex items-center justify-center px-7 py-12 sm:px-14 lg:px-16">
          <div className="w-full max-w-sm">
            <div className="mb-12 flex items-center gap-3 text-[#76524F]">
              <Flower2 size={30} strokeWidth={1.5} />
              <div>
                <h1 className="font-serif text-2xl tracking-[0.12em]">
                  KALEROSE
                </h1>
                <p className="text-[10px] tracking-[0.3em]">
                  PORTAL ADMIN
                </p>
              </div>
            </div>

            <p className="mb-3 text-xs font-semibold uppercase tracking-[0.22em] text-[#76524F]">
              Selamat datang di ruang kerja
            </p>
            <h2 className="font-serif text-4xl text-[#503832]">
              Selamat Datang
            </h2>
            <p className="mb-9 mt-3 text-sm leading-6 text-[#76524F]">
              Masuk untuk mengelola produk, penjualan, dan agenda Kalerose.
            </p>

            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label htmlFor="email" className="mb-2 block text-sm font-medium text-[#604943]">
                  Alamat Email
                </label>
                <div className="flex items-center gap-3 rounded-xl border border-[#E8DAD3] bg-white px-4 focus-within:border-[#A77B78]">
                  <Mail size={18} className="text-[#B59B93]" />
                  <input
                    id="email"
                    name="email"
                    type="email"
                    autoComplete="email"
                    required
                    placeholder="Masukkan alamat email"
                    className="h-12 w-full bg-transparent text-sm text-[#503832] outline-none placeholder:text-[#76524F]"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="password" className="mb-2 block text-sm font-medium text-[#604943]">
                  Kata Sandi
                </label>
                <div className="flex items-center gap-3 rounded-xl border border-[#E8DAD3] bg-white px-4 focus-within:border-[#A77B78]">
                  <LockKeyhole size={18} className="text-[#B59B93]" />
                  <input
                    id="password"
                    name="password"
                    type={showPassword ? "text" : "password"}
                    autoComplete="current-password"
                    required
                    placeholder="Masukkan kata sandi"
                    className="h-12 w-full bg-transparent text-sm text-[#503832] outline-none placeholder:text-[#76524F]"
                  />
                  <button
                    type="button"
                    aria-label={showPassword ? "Sembunyikan kata sandi" : "Tampilkan kata sandi"}
                    onClick={() => setShowPassword(!showPassword)}
                    className="text-[#76524F]"
                  >
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              </div>

              {error && <p role="alert" className="text-sm text-[#702C3D]">{error}</p>}
              <button
                disabled={loading}
                type="submit"
                className="mt-3 h-12 w-full rounded-xl bg-[#805A56] text-sm font-semibold text-white transition hover:bg-[#684641]"
              >
                {loading ? "Memeriksa sesi…" : "Masuk"}
              </button>
            </form>

            <p className="mt-8 text-center text-xs leading-5 text-[#76524F]">
              Akses khusus staf Kalerose yang berwenang.
              <br />
              Hubungi pengelola akun untuk mendapatkan akses.
            </p>

            <p className="mt-12 text-center text-[11px] text-[#76524F]">
              © 2026 KALEROSE. Dirangkai dengan hati.
            </p>
          </div>
        </div>
      </motion.div>
    </main>
  );
}
