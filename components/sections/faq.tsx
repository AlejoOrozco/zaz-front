"use client";

import { useId, useRef, useState, type JSX, type RefObject } from "react";
import { prefersReducedMotion } from "@/components/motion/prefers-reduced-motion";
import { useGsapEffect } from "@/components/motion/use-gsap-effect";
import { useSite, type Locale } from "@/components/shell/site-provider";
import { cn } from "@/lib/utils";

const copy = {
  en: {
    headline: "Frequently asked questions.",
    items: [
      {
        q: "Who is this for?",
        a: "Entrepreneurs and small businesses that need a page, a shop, custom software, or an AI agent, and cannot pay for a project of more than ten million pesos. It is not a corporate engagement.",
      },
      {
        q: "Where do you work?",
        a: "I work with entrepreneurs and small businesses in the Oriente Antioqueño, including Rionegro, Marinilla, El Carmen de Viboral, and Guarne. Calls are on Colombia time.",
      },
      {
        q: "How much does a website cost?",
        a: "You name the budget. I shape the scope so the page, shop, or tool fits what you can invest, with a clear price before I build.",
      },
      {
        q: "What is included?",
        a: "The build, plus hosting, security, SEO, and maintenance. You get working software, not a page that is left alone after launch.",
      },
      {
        q: "Why can the price sit below a large agency?",
        a: "You work with the person who builds it. There is no account team. The base uses professional cloud services such as Supabase, free up to a ceiling. When the business grows past that ceiling, the platform is paid. The work is not thrown away.",
      },
      {
        q: "Do you build custom software and AI agents?",
        a: "Yes. Besides websites and shops, I build tools around your process and agents that do real work inside that process.",
      },
      {
        q: "What if it is not what we agreed?",
        a: "If the result is not what we agreed, you get your money back.",
      },
    ],
  },
  es: {
    headline: "Preguntas frecuentes.",
    items: [
      {
        q: "¿Para quién es esto?",
        a: "Para emprendedores y negocios pequeños que necesitan una página, una tienda, software a la medida o un agente de IA, y todavía no pueden pagar un proyecto de más de diez millones de pesos. No es un trabajo corporativo.",
      },
      {
        q: "¿Dónde trabajas?",
        a: "Trabajo con emprendedores y negocios pequeños del Oriente Antioqueño, entre ellos Rionegro, Marinilla, El Carmen de Viboral y Guarne. Las llamadas son en horario de Colombia.",
      },
      {
        q: "¿Cuánto cuesta una página web?",
        a: "Tú pones el presupuesto. Yo ajusto el alcance para que la página, la tienda o la herramienta quepa en lo que puedes invertir, con un precio claro antes de construir.",
      },
      {
        q: "¿Qué incluye?",
        a: "La construcción, y también el hosting, la seguridad, el SEO y el mantenimiento. Recibes software en funcionamiento, no una página que se abandona al publicarla.",
      },
      {
        q: "¿Por qué el precio puede quedar por debajo de una agencia grande?",
        a: "Trabajas con quien construye. No hay un equipo de cuentas. La base usa servicios profesionales en la nube, como Supabase, gratis hasta un techo. Cuando el negocio pasa ese techo, se paga la plataforma. El trabajo no se tira.",
      },
      {
        q: "¿Haces software a la medida y agentes de IA?",
        a: "Sí. Además de páginas web y tiendas, construyo herramientas alrededor de tu proceso y agentes que hacen trabajo real dentro de ese proceso.",
      },
      {
        q: "¿Qué pasa si no es lo acordado?",
        a: "Si el resultado no es lo que acordamos, te devuelvo el dinero.",
      },
    ],
  },
} as const;

interface FaqEntry {
  q: string;
  a: string;
}

function FaqItem({ item }: { item: FaqEntry }): JSX.Element {
  const [open, setOpen] = useState(false);
  const panelId = useId();

  return (
    <div data-faq-reveal className="border-b border-line">
      <h3>
        <button
          type="button"
          aria-expanded={open}
          aria-controls={panelId}
          onClick={() => setOpen((current) => !current)}
          className="flex w-full cursor-pointer items-center justify-between gap-4 py-5 text-left"
        >
          <span className="text-base font-semibold tracking-tight text-ink md:text-lg">
            {item.q}
          </span>
          <span aria-hidden="true" className={cn("mt-0.5 h-2 w-2 shrink-0 rotate-45 border-r border-b border-ink-3 transition-transform duration-200 ease-out", open && "-rotate-135")} />
        </button>
      </h3>
      <div
        id={panelId}
        inert={!open}
        className={cn(
          "grid transition-[grid-template-rows] duration-200 ease-out",
          open ? "grid-rows-[1fr]" : "grid-rows-[0fr]",
        )}
      >
        <div className="min-h-0 overflow-hidden">
          <p className="pb-5 text-base leading-relaxed text-ink-2">{item.a}</p>
        </div>
      </div>
    </div>
  );
}

function useFaqReveal(
  sectionRef: RefObject<HTMLElement | null>,
  locale: Locale,
): void {
  useGsapEffect((gsap) => {
    const section = sectionRef.current;
    if (!section) return;

    const ctx = gsap.context(() => {
      const parts = Array.from(
        section.querySelectorAll<HTMLElement>("[data-faq-reveal]"),
      );
      if (parts.length === 0 || prefersReducedMotion()) {
        gsap.set(parts, { clearProps: "all" });
        return;
      }

      gsap.from(parts, {
        opacity: 0,
        y: 16,
        duration: 0.55,
        stagger: 0.12,
        ease: "power3.out",
        scrollTrigger: { trigger: section, start: "top 75%", once: true },
      });
    }, section);

    return () => ctx.revert();
  }, [locale, sectionRef]);
}

export function Faq(): JSX.Element {
  const { locale } = useSite();
  const t = copy[locale];
  const sectionRef = useRef<HTMLElement>(null);
  useFaqReveal(sectionRef, locale);

  return (
    <section
      ref={sectionRef}
      id="faq"
      className="relative py-[clamp(5rem,12vw,10rem)]"
      aria-labelledby="faq-heading"
    >
      <div className="mx-auto w-full max-w-[1200px] px-6 md:px-8">
        <h2
          data-faq-reveal
          id="faq-heading"
          className="max-w-xl font-sans text-[clamp(1.75rem,4vw,3rem)] font-semibold leading-[1.1] tracking-tight text-ink"
        >
          {t.headline}
        </h2>
        <div className="mt-12 grid gap-x-12 md:grid-cols-2">
          {t.items.map((item) => (
            <FaqItem key={item.q} item={item} />
          ))}
        </div>
      </div>
    </section>
  );
}
