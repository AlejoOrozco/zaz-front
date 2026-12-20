"use client";

import { useRef, type JSX } from "react";
import { useSite } from "@/components/shell/site-provider";
import { prefersReducedMotion } from "@/components/motion/prefers-reduced-motion";
import { useGsapEffect } from "@/components/motion/use-gsap-effect";

// ScrollTrigger resolves percentages against stable 100vh, even in landscape.
const VIEWPORT_PERCENT_PER_STEP = 70;

const ROMAN_GLYPHS: readonly (readonly [number, string])[] = [
  [10, "X"],
  [9, "IX"],
  [5, "V"],
  [4, "IV"],
  [1, "I"],
];

function toRoman(value: number): string {
  if (!Number.isInteger(value) || value < 1) return "";

  let remaining = value;
  let numeral = "";
  for (const [amount, glyph] of ROMAN_GLYPHS) {
    while (remaining >= amount) {
      numeral += glyph;
      remaining -= amount;
    }
  }
  return numeral;
}

const copy = {
  en: {
    headline: "What the work includes.",
    progressLabel: "Offer progress",
    items: [
      {
        title: "The scope follows your budget",
        body: "You say what you can invest. I shape a clear plan that fits that amount, before anything is built.",
      },
      {
        title: "Don't like it? Your money back",
        body: "If it isn't what we agreed, you don't pay. The risk is on me, not you.",
      },
      {
        title: "More than a simple page",
        body: "Hosting, security, SEO, and performance are included. The base uses professional cloud services such as Supabase, so the infrastructure is serious without a large-agency bill.",
      },
      {
        title: "Maintenance after launch",
        body: "After launch I stay with it: updates, fixes, and the small things that keep it running.",
      },
    ],
  },
  es: {
    headline: "Qué incluye el trabajo.",
    progressLabel: "Progreso de la oferta",
    items: [
      {
        title: "El alcance sigue tu presupuesto",
        body: "Me dices cuánto puedes invertir. Yo armo un plan claro que cabe en ese monto, antes de construir.",
      },
      {
        title: "¿No es lo acordado? Te devuelvo el dinero",
        body: "Si no es lo acordado, no pagas. El riesgo es mío, no tuyo.",
      },
      {
        title: "No es solo una página",
        body: "Hosting, seguridad, SEO y rendimiento van incluidos. La base usa servicios profesionales en la nube, como Supabase: infraestructura seria, sin la factura de una agencia grande.",
      },
      {
        title: "Mantenimiento después del lanzamiento",
        body: "Después del lanzamiento sigo ahí: actualizaciones, ajustes y lo pequeño que lo mantiene andando.",
      },
    ],
  },
} as const;

export function WhatIOffer(): JSX.Element {
  const { locale } = useSite();
  const t = copy[locale];
  const sectionRef = useRef<HTMLElement>(null);
  const pinRef = useRef<HTMLDivElement>(null);
  const counterRef = useRef<HTMLSpanElement>(null);

  useGsapEffect((gsap) => {
    const section = sectionRef.current;
    const pin = pinRef.current;
    if (!section || !pin) return;

    const reduced = prefersReducedMotion();
    const steps = Array.from(
      section.querySelectorAll<HTMLElement>("[data-offer-step]"),
    );
    const progress = section.querySelector<HTMLElement>("[data-offer-progress]");
    const counter = counterRef.current;
    const stepCount = steps.length;

    if (reduced || stepCount === 0) {
      gsap.set(steps, { autoAlpha: 1, clearProps: "transform" });
      if (progress) gsap.set(progress, { scaleX: 1 });
      if (counter) {
        counter.textContent = toRoman(stepCount);
      }
      return;
    }

    const ctx = gsap.context(() => {
      gsap.set(steps, { autoAlpha: 0 });
      gsap.set(steps[0], { autoAlpha: 1 });
      if (progress) gsap.set(progress, { scaleX: 0, transformOrigin: "left" });

      const fade = 0.5;
      const hold = 0.4;
      const totalDuration = (stepCount - 1) * (fade + hold) + hold;

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: section,
          start: "top top",
          end: `+=${stepCount * VIEWPORT_PERCENT_PER_STEP}%`,
          pin,
          scrub: 0.25,
          anticipatePin: 1,
          onUpdate: (self) => {
            if (!counter) return;
            const index = Math.min(
              stepCount - 1,
              Math.floor(self.progress * stepCount),
            );
            counter.textContent = toRoman(index + 1);
          },
        },
      });

      if (progress) {
        tl.fromTo(
          progress,
          { scaleX: 0 },
          { scaleX: 1, ease: "none", duration: totalDuration },
          0,
        );
      }

      steps.forEach((step, index) => {
        if (index === 0) {
          tl.to({}, { duration: hold }, 0);
          return;
        }

        const prev = steps[index - 1];
        const at = index * (fade + hold) - fade;

        tl.to(
          prev,
          {
            autoAlpha: 0,
            duration: fade,
            ease: "power1.inOut",
          },
          at,
        );
        tl.fromTo(
          step,
          { autoAlpha: 0 },
          {
            autoAlpha: 1,
            duration: fade,
            ease: "power1.inOut",
          },
          at,
        );
        tl.to({}, { duration: hold }, at + fade);
      });
    }, section);

    return () => ctx.revert();
  }, [locale]);

  const total = toRoman(t.items.length);

  return (
    <section
      ref={sectionRef}
      id="offer"
      className="relative"
      aria-labelledby="offer-heading"
    >
      <div
        ref={pinRef}
        className="flex min-h-svh flex-col justify-center py-[clamp(4rem,10vw,7rem)]"
      >
        <div className="mx-auto w-full max-w-[1200px] px-6 md:px-8">
          <h2
            id="offer-heading"
            className="max-w-xl font-sans text-[clamp(1.75rem,4vw,3rem)] font-semibold leading-[1.1] tracking-tight text-ink"
          >
            {t.headline}
          </h2>

          <div className="relative mt-14 min-h-[14rem] overflow-hidden md:mt-20 md:min-h-[16rem]">
            {t.items.map((item, index) => {
              const number = toRoman(index + 1);
              return (
                <div
                  key={item.title}
                  data-offer-step
                  className="absolute inset-0 flex flex-col justify-center"
                >
                  <span
                    className="font-sans text-5xl font-semibold tracking-tight text-ink/40 md:text-6xl"
                    aria-hidden="true"
                  >
                    {number}
                  </span>
                  <h3 className="mt-4 max-w-2xl font-sans text-[clamp(1.5rem,3.2vw,2.5rem)] font-semibold leading-[1.15] tracking-tight text-ink">
                    {item.title}
                  </h3>
                  <p className="mt-4 max-w-lg text-base leading-relaxed text-ink-2 md:text-lg">
                    {item.body}
                  </p>
                </div>
              );
            })}
          </div>

          <div className="mt-12 flex max-w-md items-center gap-4">
            <div
              className="relative h-[2px] min-w-0 flex-1 overflow-hidden rounded-full bg-line"
              role="progressbar"
              aria-label={t.progressLabel}
              aria-valuemin={0}
              aria-valuemax={100}
            >
              <div
                data-offer-progress
                className="absolute inset-y-0 left-0 w-full origin-left bg-ink"
                style={{ transform: "scaleX(0)" }}
              />
            </div>
            <p
              className="shrink-0 text-[0.75rem] tabular-nums tracking-[0.14em] text-ink-3"
              aria-hidden="true"
            >
              <span ref={counterRef}>I</span>
              <span className="mx-1 text-ink-3">/</span>
              <span>{total}</span>
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
