"use client";

import { useEffect, useState, type JSX } from "react";
import { BookCallButton } from "@/components/ui/book-call-button";
import { StepStack } from "@/components/ui/step-stack";
import { useSite } from "@/components/shell/site-provider";
import { cn } from "@/lib/utils";

const copy = {
  en: {
    headline: "Why trust me.",
    lead: "What I build has to keep working after launch. A page that is left alone the week it goes live is not the work.",
    prompt: "Ready to start?",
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
    prompt: "¿Estás listo para empezar?",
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

interface TrustItem {
  title: string;
  body: string;
}

function usePrefersReducedMotion(): boolean {
  const [reduced, setReduced] = useState(true);

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = (): void => setReduced(media.matches);
    update();
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);

  return reduced;
}

function TrustCard({
  item,
  className,
}: {
  item: TrustItem;
  className?: string;
}): JSX.Element {
  return (
    <article
      className={cn(
        "flex h-full flex-col overflow-hidden rounded-[14px] border border-line bg-paper-2 p-6 shadow-[0_18px_40px_color-mix(in_srgb,var(--ink)_10%,transparent)]",
        className,
      )}
    >
      <h3 className="text-xl font-semibold tracking-tight text-ink">
        {item.title}
      </h3>
      <p className="mt-2 text-base leading-relaxed text-ink-2">{item.body}</p>
    </article>
  );
}

function TrustHeader({
  headline,
  lead,
}: {
  headline: string;
  lead: string;
}): JSX.Element {
  return (
    <>
      <h2
        id="trust-heading"
        className="max-w-xl font-sans text-[clamp(1.75rem,4vw,3rem)] font-semibold leading-[1.1] tracking-tight text-ink"
      >
        {headline}
      </h2>
      <p className="mt-4 max-w-2xl text-base leading-relaxed text-ink-2 md:mt-5 md:text-lg">
        {lead}
      </p>
    </>
  );
}

function TrustFooter({
  prompt,
  cta,
}: {
  prompt: string;
  cta: string;
}): JSX.Element {
  return (
    <div className="flex flex-col items-start gap-4">
      <p className="text-lg font-semibold tracking-tight text-ink md:text-xl">
        {prompt}
      </p>
      <BookCallButton href="#book">{cta}</BookCallButton>
    </div>
  );
}

function TrustStatic({
  headline,
  lead,
  prompt,
  cta,
  items,
}: {
  headline: string;
  lead: string;
  prompt: string;
  cta: string;
  items: readonly TrustItem[];
}): JSX.Element {
  return (
    <section
      id="trust"
      className="relative scroll-mt-24 py-[clamp(5rem,12vw,10rem)]"
      aria-labelledby="trust-heading"
    >
      <div className="mx-auto w-full max-w-[1200px] px-6 md:px-8">
        <TrustHeader headline={headline} lead={lead} />
        <ol className="mt-12 grid gap-4">
          {items.map((item) => (
            <li key={item.title}>
              <TrustCard item={item} />
            </li>
          ))}
        </ol>
        <div className="mt-10">
          <TrustFooter prompt={prompt} cta={cta} />
        </div>
      </div>
    </section>
  );
}

export function WhyTrust(): JSX.Element {
  const { locale } = useSite();
  const t = copy[locale];
  const reduced = usePrefersReducedMotion();

  if (reduced) {
    return (
      <TrustStatic
        headline={t.headline}
        lead={t.lead}
        prompt={t.prompt}
        cta={t.cta}
        items={t.items}
      />
    );
  }

  return (
    <StepStack
      key={locale}
      id="trust"
      labelledBy="trust-heading"
      header={<TrustHeader headline={t.headline} lead={t.lead} />}
      footer={<TrustFooter prompt={t.prompt} cta={t.cta} />}
      steps={t.items.map((item) => ({
        id: item.title,
        label: `${item.title}. ${item.body}`,
        content: <TrustCard item={item} />,
      }))}
    />
  );
}
