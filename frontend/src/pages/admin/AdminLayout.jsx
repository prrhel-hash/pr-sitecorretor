import { useState } from "react";
import { Link, Navigate, NavLink, Outlet, useNavigate } from "react-router-dom";
import { Building2, ExternalLink, LayoutDashboard, LogOut, Menu, Settings2, X } from "lucide-react";
import { useAuth } from "../../admin/auth";
import { Wordmark } from "../../components/brand/Wordmark";

const NAV = [
  { to: "/admin", label: "Dashboard", icon: LayoutDashboard, end: true, testId: "admin-nav-dashboard" },
  { to: "/admin/imoveis", label: "Imóveis", icon: Building2, end: false, testId: "admin-nav-imoveis" },
  { to: "/admin/configuracoes", label: "Configurações", icon: Settings2, end: false, testId: "admin-nav-config" },
];

const linkClass = ({ isActive }) =>
  `flex items-center gap-3 px-4 py-3 text-xs font-semibold uppercase tracking-[0.16em] transition-colors duration-300 ${
    isActive ? "bg-white/5 text-gold" : "text-white/65 hover:text-champagne"
  }`;

export default function AdminLayout() {
  const { user, loading, logout } = useAuth();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-navy" data-testid="admin-loading">
        <span className="text-xs uppercase tracking-[0.25em] text-champagne/70">Carregando...</span>
      </div>
    );
  }
  if (!user) return <Navigate to="/admin/login" replace />;

  const onLogout = async () => {
    await logout();
    navigate("/admin/login");
  };

  const renderSidebar = (suffix = "") => (
    <div className="flex h-full flex-col">
      <div className="border-b border-white/10 px-4 py-5">
        <Wordmark variant="white" />
      </div>
      <nav aria-label="Navegação administrativa" className="flex-1 py-4">
        {NAV.map((item) => (
          <NavLink key={item.to} to={item.to} end={item.end} data-testid={`${item.testId}${suffix}`} className={linkClass} onClick={() => setMenuOpen(false)}>
            <item.icon size={16} strokeWidth={1.75} aria-hidden="true" />
            {item.label}
          </NavLink>
        ))}
      </nav>
      <div className="border-t border-white/10 p-4">
        <Link to="/" data-testid={`admin-view-site-link${suffix}`} className="mb-2 flex items-center gap-3 px-4 py-2 text-xs uppercase tracking-[0.16em] text-white/50 transition-colors duration-300 hover:text-champagne">
          <ExternalLink size={14} aria-hidden="true" /> Ver site
        </Link>
        <button
          type="button"
          onClick={onLogout}
          data-testid={`admin-logout-button${suffix}`}
          className="flex w-full items-center gap-3 px-4 py-2 text-left text-xs font-semibold uppercase tracking-[0.16em] text-white/65 transition-colors duration-300 hover:text-gold"
        >
          <LogOut size={14} aria-hidden="true" /> Sair
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-mist" data-testid="admin-layout">
      <aside className="fixed inset-y-0 left-0 hidden w-60 bg-navy lg:block">{renderSidebar()}</aside>
      <div className="sticky top-0 z-40 flex items-center justify-between border-b border-white/10 bg-navy px-5 py-3 lg:hidden">
        <Wordmark variant="white" size="sm" />
        <button
          type="button"
          data-testid="admin-mobile-menu-toggle"
          aria-expanded={menuOpen}
          aria-label={menuOpen ? "Fechar menu" : "Abrir menu"}
          onClick={() => setMenuOpen((v) => !v)}
          className="text-white"
        >
          {menuOpen ? <X size={22} strokeWidth={1.5} /> : <Menu size={22} strokeWidth={1.5} />}
        </button>
      </div>
      {menuOpen && (
        <div className="fixed inset-0 z-30 bg-navy pt-14 lg:hidden" data-testid="admin-mobile-menu">
          {renderSidebar("-mobile")}
        </div>
      )}
      <main className="px-5 py-8 sm:px-8 lg:ml-60 lg:py-10">
        <Outlet />
      </main>
    </div>
  );
}
