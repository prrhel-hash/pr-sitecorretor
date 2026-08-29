import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { ArrowLeft, Lock } from "lucide-react";
import { useAuth } from "../../admin/auth";
import { formatApiErrorDetail } from "../../admin/api";
import { Wordmark } from "../../components/brand/Wordmark";

export default function AdminLogin() {
  const { user, loading, login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  if (!loading && user) return <Navigate to="/admin" replace />;

  const onSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      await login(email, password);
      navigate("/admin");
    } catch (err) {
      setError(formatApiErrorDetail(err.response?.data?.detail));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-navy px-5" data-testid="admin-login-page">
      <div className="w-full max-w-sm">
        <div className="mb-10 text-center">
          <Wordmark variant="white" size="md" />
        </div>
        <form
          onSubmit={onSubmit}
          className="border border-white/10 bg-deepblue/40 p-8 backdrop-blur-sm"
          data-testid="admin-login-form"
        >
          <h1 className="flex items-center gap-2 font-serif text-xl text-white">
            <Lock size={16} strokeWidth={1.75} className="text-gold" aria-hidden="true" />
            Área administrativa
          </h1>
          <label className="mt-6 block text-xs font-semibold uppercase tracking-[0.18em] text-white/60" htmlFor="admin-email">
            E-mail
          </label>
          <input
            id="admin-email"
            data-testid="admin-login-email"
            type="email"
            required
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="mt-2 w-full border border-white/15 bg-navy px-4 py-3 text-sm text-white outline-none transition-colors duration-300 focus:border-gold"
          />
          <label className="mt-5 block text-xs font-semibold uppercase tracking-[0.18em] text-white/60" htmlFor="admin-password">
            Senha
          </label>
          <input
            id="admin-password"
            data-testid="admin-login-password"
            type="password"
            required
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="mt-2 w-full border border-white/15 bg-navy px-4 py-3 text-sm text-white outline-none transition-colors duration-300 focus:border-gold"
          />
          {error && (
            <p data-testid="admin-login-error" role="alert" className="mt-4 border border-gold/30 bg-gold/10 px-4 py-3 text-xs text-champagne">
              {error}
            </p>
          )}
          <button
            type="submit"
            data-testid="admin-login-submit"
            disabled={submitting}
            className="mt-7 w-full bg-gold px-6 py-3.5 text-xs font-semibold uppercase tracking-[0.18em] text-navy transition-colors duration-300 hover:bg-champagne disabled:opacity-60"
          >
            {submitting ? "Entrando..." : "Entrar"}
          </button>
        </form>
        <Link
          to="/"
          data-testid="admin-login-back-link"
          className="mt-6 inline-flex items-center gap-2 text-xs uppercase tracking-[0.18em] text-white/50 transition-colors duration-300 hover:text-champagne"
        >
          <ArrowLeft size={14} aria-hidden="true" /> Voltar ao site
        </Link>
      </div>
    </div>
  );
}
