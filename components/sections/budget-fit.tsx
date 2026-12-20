"use client";

import { useRef, type JSX } from "react";
import { useScrollReveal } from "@/components/motion/use-scroll-reveal";
import { useSite } from "@/components/shell/site-provider";

const copy = {
  en: {
    headline: "How it fits your budget.",
    lead: "A good page, shop, tool, or agent does not have to cost what a large agency charges. The scope adjusts. The infrastructure does too.",
    items: [
      {
        title: "You name the budget",
        body: "You tell me what you can invest. Before I build, I show you a clear plan that fits that amount.",
      },
      {
        title: "I use services with a free ceiling",
        body: "The base uses professional cloud services, such as Supabase. Several of them are free up to a ceiling, so a small business does not pay for infrastructure it does not need yet.",
      },
      {
        title: "When you grow, you pay the platform",
        body: "If the business passes that ceiling, the service is paid. The work is not thrown away to start again.",
      },
      {
        title: "You pay for the work",
        body: "You work with the person who builds it. There is no account team, and the base is not inflated to look like a large agency.",
      },
    ],
  },
  es: {
    headline: "Cómo cabe en tu presupuesto.",
    lead: "Una buena página, tienda, herramienta o agente no tiene que costar lo que cobra una agencia grande. El alcance se ajusta. La infraestructura también.",
    items: [
      {
        title: "Tú pones el presupuesto",
        body: "Me dices cuánto puedes invertir. Antes de construir te muestro un plan claro que cabe en ese monto.",
      },
      {
        title: "Uso servicios con un techo gratis",
        body: "La base usa servicios profesionales en la nube, como Supabase. Varios son gratis hasta un techo, así un negocio pequeño no paga infraestructura que todavía no necesita.",
      },
      {
        title: "Cuando creces, pagas la plataforma",
        body: "Si el negocio pasa ese techo, se paga el servicio. No hay que tirar el trabajo y empezar de cero.",
      },
      {
        title: "Pagas el trabajo",
        body: "Trabajas con quien construye. No hay un equipo de cuentas, y la base no se infla para parecer de agencia grande.",
      },
    ],
  },
} as const;

export function BudgetFit(): JSX.Element {
  const { locale } = useSite();
  const t = copy[locale];
  const sectionRef = useRef<HTMLElement>(null);
  useScrollReveal(sectionRef, "[data-budget-reveal]", locale);

  return (
    <section
      ref={sectionRef}
      id="budget"
      className="relative py-[clamp(5rem,12vw,10rem)]"
      aria-labelledby="budget-heading"
    >
      <div className="mx-auto w-full max-w-[1200px] px-6 md:px-8">
        <h2
          data-budget-reveal
          id="budget-heading"
          className="max-w-xl font-sans text-[clamp(1.75rem,4vw,3rem)] font-semibold leading-[1.1] tracking-tight text-ink"
        >
          {t.headline}
        </h2>
        <p
          data-budget-reveal
          className="mt-6 max-w-2xl text-base leading-relaxed text-ink-2 md:text-lg"
        >
          {t.lead}
        </p>

        <ol className="mt-12 grid gap-4 md:grid-cols-2">
          {t.items.map((item, index) => {
            const number = String(index + 1).padStart(2, "0");
            return (
              <li key={item.title} data-budget-reveal>
                <div className="h-full rounded-[14px] border border-line bg-paper p-6 transition-[border-color,box-shadow,transform] duration-200 hover:-translate-y-0.5 hover:border-ink/25 hover:shadow-[0_8px_30px_rgba(0,0,0,0.04)]">
                  <span
                    className="font-sans text-sm font-medium tracking-[0.14em] text-ink-3"
                    aria-hidden="true"
                  >
                    {number}
                  </span>
                  <h3 className="mt-3 text-lg font-semibold tracking-tight text-ink md:text-xl">
                    {item.title}
                  </h3>
                  <p className="mt-2 max-w-xl text-base leading-relaxed text-ink-2">
                    {item.body}
                  </p>
                </div>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}
