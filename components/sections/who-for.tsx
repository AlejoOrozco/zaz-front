"use client";

import { useRef, type JSX } from "react";
import { useScrollReveal } from "@/components/motion/use-scroll-reveal";
import { useSite } from "@/components/shell/site-provider";

const copy = {
  en: {
    headline: "Who this is for.",
    lead: "For entrepreneurs and small businesses in the Oriente Antioqueño. A website, a shop, custom software, or an AI agent: the work follows what you need, and the scope follows your budget.",
    items: [
      {
        title: "If you are starting or growing",
        body: "You need a presence on the web, a way to sell, or a tool for the day to day, and you cannot pay for a project of more than ten million pesos.",
      },
      {
        title: "If you want the person who builds it",
        body: "You tell me the problem. I set the scope, I build it, and I answer. There is no account team in between.",
      },
      {
        title: "If you are not a large company",
        body: "This work is not a corporate project. It is for a business that needs something serious, with a real budget.",
      },
    ],
  },
  es: {
    headline: "Para quién es.",
    lead: "Para emprendedores y negocios pequeños del Oriente Antioqueño. Una página, una tienda, software a la medida o un agente de IA: el trabajo sigue lo que necesitas, y el alcance sigue tu presupuesto.",
    items: [
      {
        title: "Si estás empezando o creciendo",
        body: "Necesitas presencia en la web, una forma de vender o una herramienta para el día a día, y todavía no puedes pagar un proyecto de más de diez millones de pesos.",
      },
      {
        title: "Si quieres hablar con quien construye",
        body: "Me cuentas el problema. Yo defino el alcance, lo construyo y te respondo. No hay un equipo de cuentas en el medio.",
      },
      {
        title: "Si no eres una empresa grande",
        body: "Este trabajo no es un proyecto corporativo. Es para un negocio que necesita algo serio, con un presupuesto real.",
      },
    ],
  },
} as const;

export function WhoFor(): JSX.Element {
  const { locale } = useSite();
  const t = copy[locale];
  const sectionRef = useRef<HTMLElement>(null);
  useScrollReveal(sectionRef, "[data-who-reveal]", locale);

  return (
    <section
      ref={sectionRef}
      id="who"
      className="relative py-[clamp(5rem,12vw,10rem)]"
      aria-labelledby="who-heading"
    >
      <div className="mx-auto w-full max-w-[1200px] px-6 md:px-8">
        <h2
          data-who-reveal
          id="who-heading"
          className="max-w-xl font-sans text-[clamp(1.75rem,4vw,3rem)] font-semibold leading-[1.1] tracking-tight text-ink"
        >
          {t.headline}
        </h2>
        <p
          data-who-reveal
          className="mt-6 max-w-2xl text-base leading-relaxed text-ink-2 md:text-lg"
        >
          {t.lead}
        </p>

        <ul className="mt-12 grid gap-4 md:grid-cols-3">
          {t.items.map((item) => (
            <li key={item.title} data-who-reveal>
              <div className="h-full rounded-[14px] border border-line bg-paper p-6 transition-[border-color,box-shadow,transform] duration-200 hover:-translate-y-0.5 hover:border-ink/25 hover:shadow-[0_8px_30px_rgba(0,0,0,0.04)]">
                <h3 className="text-lg font-semibold tracking-tight text-ink">
                  {item.title}
                </h3>
                <p className="mt-2 text-base leading-relaxed text-ink-2">
                  {item.body}
                </p>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
