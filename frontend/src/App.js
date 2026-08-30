import "@/App.css";
import { useEffect } from "react";
import { BrowserRouter, Routes, Route, useLocation } from "react-router-dom";
import { AuthProvider } from "@/admin/auth";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import HomePage from "@/pages/HomePage";
import ComingSoonPage from "@/pages/ComingSoonPage";
import CatalogPage from "@/pages/CatalogPage";
import PropertyDetailPage from "@/pages/PropertyDetailPage";
import AdminLogin from "@/pages/admin/AdminLogin";
import AdminLayout from "@/pages/admin/AdminLayout";
import AdminDashboard from "@/pages/admin/AdminDashboard";
import AdminProperties from "@/pages/admin/AdminProperties";
import PropertyForm from "@/pages/admin/PropertyForm";
import AdminSettings from "@/pages/admin/AdminSettings";

function SiteShell() {
  return (
    <div className="flex min-h-screen flex-col bg-white font-sans text-navy">
      <SiteHeader />
      <main className="flex-1">
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/imoveis" element={<CatalogPage />} />
          <Route path="/imoveis/:slug" element={<PropertyDetailPage />} />
          <Route
            path="/encontrar-imovel"
            element={
              <ComingSoonPage
                title="Encontrar meu imóvel"
                note="Formulário de busca personalizada — próxima etapa do projeto."
              />
            }
          />
          <Route
            path="/agendar"
            element={
              <ComingSoonPage
                title="Agendar conversa"
                note="Agenda online — próxima etapa do projeto."
              />
            }
          />
          <Route
            path="*"
            element={
              <ComingSoonPage
                title="Página não encontrada"
                note="O endereço acessado não existe ou foi movido."
              />
            }
          />
        </Routes>
      </main>
      <SiteFooter />
    </div>
  );
}

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    if ("scrollRestoration" in window.history) {
      window.history.scrollRestoration = "manual";
    }
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

function App() {
  return (
    <BrowserRouter>
      <ScrollToTop />
      <AuthProvider>
        <Routes>
          <Route path="/admin/login" element={<AdminLogin />} />
          <Route path="/admin" element={<AdminLayout />}>
            <Route index element={<AdminDashboard />} />
            <Route path="imoveis" element={<AdminProperties />} />
            <Route path="imoveis/novo" element={<PropertyForm />} />
            <Route path="imoveis/:propertyId/editar" element={<PropertyForm />} />
            <Route path="configuracoes" element={<AdminSettings />} />
          </Route>
          <Route path="*" element={<SiteShell />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
