import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import { Hero } from "../components/home/Hero";
import { Positioning } from "../components/home/Positioning";
import { AboutSection } from "../components/home/AboutSection";
import { Categories } from "../components/home/Categories";
import { CaptureSection } from "../components/home/CaptureSection";
import { FinalCta } from "../components/home/FinalCta";

// Espaço de conteúdo editorial (blog) reservado: não publicar conteúdo fictício.
export default function HomePage() {
  const { hash } = useLocation();

  useEffect(() => {
    if (!hash) return;
    const el = document.querySelector(hash);
    if (!el) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollIntoView({ behavior: reduced ? "auto" : "smooth" });
  }, [hash]);

  return (
    <div data-testid="home-page">
      <Hero />
      <Positioning />
      <Categories />
      <AboutSection />
      <CaptureSection />
      <FinalCta />
    </div>
  );
}
