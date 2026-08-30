import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";

const CATEGORIES = [
  {
    title: "Comprar",
    desc: "O lugar certo para viver o seu próximo capítulo.",
    to: "/imoveis?purpose=buy",
    testId: "category-comprar",
  },
  {
    title: "Alugar",
    desc: "Flexibilidade para cada fase, sem abrir mão da escolha certa.",
    to: "/imoveis?purpose=rent",
    testId: "category-alugar",
  },
  {
    title: "Investir",
    desc: "Oportunidades avaliadas com olhar criterioso e consultivo.",
    to: "/imoveis?purpose=invest",
    testId: "category-investir",
  },
];

export const Categories = () => (
  <section data-testid="categories-section" className="bg-white">
    <div className="mx-auto max-w-6xl px-5 py-24 sm:px-8 sm:py-32">
      <p className="text-xs font-semibold uppercase tracking-[0.3em] text-accent">
        O que você procura
      </p>
      <div className="mt-10">
        {CATEGORIES.map((cat) => (
          <Link
            key={cat.to}
            to={cat.to}
            data-testid={cat.testId}
            className="group flex items-center justify-between gap-6 border-t border-navy/10 py-8 transition-colors duration-300 last:border-b hover:bg-mist/60 sm:py-10"
          >
            <div className="px-2 sm:px-4">
              <h3 className="font-serif text-2xl text-navy transition-colors duration-300 group-hover:text-deepblue sm:text-3xl">
                {cat.title}
              </h3>
              <p className="mt-2 text-sm text-navy/55">{cat.desc}</p>
            </div>
            <ArrowUpRight
              size={26}
              strokeWidth={1.5}
              aria-hidden="true"
              className="shrink-0 text-accent transition-transform duration-300 group-hover:-translate-y-1 group-hover:translate-x-1"
            />
          </Link>
        ))}
      </div>
    </div>
  </section>
);
