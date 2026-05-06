import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { register } from "../services/authApi";

interface RegisterFormProps {
  onLoginSuccess: (token: string, user: any) => void;
}

export function RegisterForm({ onLoginSuccess }: RegisterFormProps) {
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setIsLoading(true);

    try {
      if (password !== confirmPassword) {
        throw new Error("Konfirmasi password tidak cocok");
      }

      const data = await register({ name, email, password, confirmPassword });
      onLoginSuccess(data.token, data.user);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Terjadi kesalahan saat pendaftaran");
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4 py-12 sm:px-6 lg:px-8">
      <div className="w-full max-w-md space-y-8 rounded-3xl bg-white p-8 shadow-large sm:p-10">
        <div>
          <h2 className="text-center font-display text-3xl font-bold tracking-tight text-text">
            Daftar Akun Baru
          </h2>
          <p className="mt-2 text-center text-sm text-text-light">
            Mulai perjalanan akademik yang lebih terorganisir
          </p>
        </div>
        
        <form className="mt-8 space-y-6" onSubmit={handleSubmit}>
          {error && (
            <div className="rounded-xl bg-red-50 p-4 text-sm text-red-600">
              {error}
            </div>
          )}
          
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-text-light mb-1">Nama Lengkap</label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="block w-full rounded-xl border border-accent bg-background-light px-4 py-3 text-text placeholder:text-accent-dark focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all"
                placeholder="Budi Santoso"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-text-light mb-1">Email</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="block w-full rounded-xl border border-accent bg-background-light px-4 py-3 text-text placeholder:text-accent-dark focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all"
                placeholder="email@kampus.ac.id"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-text-light mb-1">Password</label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="block w-full rounded-xl border border-accent bg-background-light px-4 py-3 text-text placeholder:text-accent-dark focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all"
                placeholder="••••••••"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-text-light mb-1">Konfirmasi Password</label>
              <input
                type="password"
                required
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="block w-full rounded-xl border border-accent bg-background-light px-4 py-3 text-text placeholder:text-accent-dark focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all"
                placeholder="••••••••"
              />
            </div>
          </div>

          <div>
            <button
              type="submit"
              disabled={isLoading}
              className="group relative flex w-full justify-center rounded-xl bg-primary px-4 py-3 text-sm font-semibold text-white hover:bg-primary-dark focus:outline-none focus:ring-2 focus:ring-primary/20 focus:ring-offset-2 transition-all disabled:opacity-70"
            >
              {isLoading ? "Memproses..." : "Daftar Sekarang"}
            </button>
          </div>
        </form>

        <div className="text-center">
          <button
            type="button"
            onClick={() => navigate("/login")}
            className="text-sm font-medium text-primary hover:text-primary-dark transition-colors"
          >
            Sudah punya akun? Masuk di sini
          </button>
        </div>
      </div>
    </div>
  );
}
