"use client";

import { useRef, type JSX } from "react";
import { useScrollReveal } from "@/components/motion/use-scroll-reveal";
import { BookCallButton } from "@/components/ui/book-call-button";
import { useSite } from "@/components/shell/site-provider";

const copy = {
  en: {
    headline: "Why trust me.",
    lead: "What I build has to keep working after launch. A page that is left alone the week it goes live is not the work.",
    cta: "Talk to me directly",
    items: [
      {
        title: "I do the work",
        body: "I am Alejandro. I set the scope, I build it, and I answer. If something does not fit, you talk to the same person.",
      },
      {
        title: "Not what we agreed? Your money back",
        body: "The risk is on me. If the result is not what we agreed, you do not pay.",
      },
      {
        title: "It is not disposable",
        body: "Hosting, security, and maintenance come with the work. The site is not left alone the day it is published.",
      },
      {
        title: "I stay after launch",
        body: "Updates, fixes, and the small things that keep it running. That is also part of the trust.",
      },
    ],
  },
  es: {
    headline: "Por qué confiar en mí.",
    lead: "Lo que construyo tiene que seguir sirviendo después del lanzamiento. Una página que se abandona la semana en que se publica no es el trabajo.",
    cta: "Háblame directamente",
    items: [
      {
        title: "El trabajo lo hago yo",
        body: "Soy Alejandro. Defino el alcance, construyo y respondo. Si algo no cuadra, hablas con la misma persona.",
      },
      {
        title: "¿No es lo acordado? Te devuelvo el dinero",
        body: "El riesgo es mío. Si el resultado no es lo que acordamos, no pagas.",
      },
      {
        title: "No es desechable",
        body: "Hosting, seguridad y mantenimiento van con el trabajo. El sitio no se queda solo el día que se publica.",
      },
      {
        title: "Sigo después del lanzamiento",
        body: "Actualizaciones, arreglos y lo pequeño que lo mantiene andando. Eso también es parte de confiar.",
      },
    ],
  },
} as const;

export function WhyTrust(): JSX.Element {
  const { locale } = useSite();
  const t = copy[locale];
  const sectionRef = useRef<HTMLElement>(null);
  useScrollReveal(sectionRef, "[data-trust-reveal]", locale);

  return (
    <section
      ref={sectionRef}
      id="trust"
      className="relative py-[clamp(5rem,12vw,10rem)]"
      aria-labelledby="trust-heading"
    >
      <div className="mx-auto w-full max-w-[1200px] px-6 md:px-8">
        <h2
          data-trust-reveal
          id="trust-heading"
          className="max-w-xl font-sans text-[clamp(1.75rem,4vw,3rem)] font-semibold leading-[1.1] tracking-tight text-ink"
        >
          {t.headline}
        </h2>
        <p
          data-trust-reveal
          className="mt-6 max-w-2xl text-base leading-relaxed text-ink-2 md:text-lg"
        >
          {t.lead}
        </p>

        <ul className="mt-12 grid gap-4 md:grid-cols-2">
          {t.items.map((item) => (
            <li key={item.title} data-trust-reveal>
              <div className="h-full rounded-[14px] border border-line bg-paper p-6 transition-[border-color,box-shadow,transform] duration-200 hover:-translate-y-0.5 hover:border-ink/25 hover:shadow-[0_8px_30px_rgba(0,0,0,0.04)]">
                <h3 className="text-lg font-semibold tracking-tight text-ink md:text-xl">
                  {item.title}
                </h3>
                <p className="mt-2 max-w-xl text-base leading-relaxed text-ink-2">
                  {item.body}
                </p>
              </div>
            </li>
          ))}
        </ul>

        <div data-trust-reveal className="mt-10">
          <BookCallButton href="#book">{t.cta}</BookCallButton>
        </div>
      </div>
    </section>
  );
}
