"use client";

import { useEffect, useRef, useState, type JSX } from "react";
import dynamic from "next/dynamic";
import { BookCallButton } from "@/components/ui/book-call-button";
import { useSite } from "@/components/shell/site-provider";
import { loadGsap } from "@/components/motion/gsap-setup";
import { prefersReducedMotion } from "@/components/motion/prefers-reduced-motion";
import { idleFloat } from "@/components/motion/helpers";

const Entropy = dynamic(
  () => import("@/components/ui/entropy").then((mod) => mod.Entropy),
  {
    loading: () => (
      <div className="aspect-square w-full rounded-2xl border border-line bg-paper shadow-[0_8px_40px_rgba(0,0,0,0.06)]" />
    ),
  },
);

const copy = {
  en: {
    headline: "Websites and custom software.",
    sub: "For entrepreneurs and small businesses in Rionegro, Marinilla, El Carmen de Viboral, Guarne, and the rest of eastern Antioquia.",
    book: "Book a call",
    why: "How I work",
  },
  es: {
    headline: "Páginas web y software a la medida.",
    sub: "Para emprendedores y negocios pequeños en Rionegro, Marinilla, El Carmen de Viboral, Guarne y el resto del Oriente.",
    book: "Agenda una llamada",
    why: "Cómo trabajo",
  },
} as const;

function useEntropySize(): number {
  const [size, setSize] = useState(420);

  useEffect(() => {
    function update(): void {
      const width = window.innerWidth;
      if (width < 480) {
        setSize(Math.min(width - 48, 320));
        return;
      }
      if (width < 768) {
        setSize(360);
        return;
      }
      if (width < 1024) {
        setSize(400);
        return;
      }
      setSize(440);
    }

    update();
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, []);

  return size;
}

function scrubHero(
  gsap: Awaited<ReturnType<typeof loadGsap>>,
  section: HTMLElement,
  target: HTMLElement,
  end: { y: number; opacity: number },
): void {
  gsap.fromTo(
    target,
    { y: 0, opacity: 1 },
    {
      ...end,
      ease: "none",
      immediateRender: false,
      scrollTrigger: {
        trigger: section,
        start: "top top",
        end: "bottom top",
        scrub: true,
        invalidateOnRefresh: true,
      },
    },
  );
}

export function Hero(): JSX.Element {
  const { locale, theme } = useSite();
  const t = copy[locale];
  const size = useEntropySize();
  const sectionRef = useRef<HTMLElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const graphicRef = useRef<HTMLDivElement>(null);
  const floatRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const section = sectionRef.current;
    const content = contentRef.current;
    const graphic = graphicRef.current;
    if (!section || !content || !graphic || prefersReducedMotion()) return;

    let cancelled = false;
    let revert: (() => void) | undefined;

    void loadGsap().then((gsap) => {
      if (cancelled) return;
      const ctx = gsap.context(() => {
        if (floatRef.current) idleFloat(gsap, floatRef.current, { y: 10, duration: 3.6 });
        scrubHero(gsap, section, graphic, { y: -80, opacity: 0.35 });
        scrubHero(gsap, section, content, { y: -40, opacity: 0.15 });
      }, section);
      revert = () => ctx.revert();
    });

    return () => {
      cancelled = true;
      revert?.();
    };
  }, [locale]);

  return (
    <section
      ref={sectionRef}
      id="top"
      className="relative flex min-h-svh items-center overflow-hidden pt-20 pb-16 md:pt-24"
    >
      <div className="mx-auto grid w-full max-w-[1200px] items-center gap-12 px-6 md:grid-cols-2 md:gap-10 md:px-8 lg:gap-16">
        <div ref={contentRef} className="flex flex-col items-start text-left">
          <h1 className="max-w-[16ch] font-sans text-[clamp(2.4rem,6vw,4.6rem)] font-semibold leading-[1.05] tracking-tight text-ink">
            {t.headline}
          </h1>

          <p className="mt-6 max-w-md text-base leading-relaxed text-ink-2 md:text-lg">
            {t.sub}
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <BookCallButton href="#book">{t.book}</BookCallButton>
            <a
              href="#why"
              className="inline-flex h-11 items-center justify-center rounded-full border border-ink/20 bg-transparent px-6 text-sm font-medium text-ink transition-colors hover:border-ink/40 hover:bg-paper-2"
            >
              {t.why}
            </a>
          </div>
        </div>

        <div
          ref={graphicRef}
          className="flex justify-center will-change-transform md:justify-end"
        >
          <div ref={floatRef} className="will-change-transform">
            <Entropy
              size={size}
              theme={theme}
              className="rounded-2xl shadow-[0_8px_40px_rgba(0,0,0,0.06)]"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
