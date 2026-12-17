"use client";

import { useEffect, useRef, type JSX } from "react";
import { useSite } from "@/components/shell/site-provider";
import {
  ensureGsap,
  prefersReducedMotion,
} from "@/components/motion/gsap-setup";
import { BuildFeatures } from "./build-features";

const copy = {
  en: {
    headline: "If you can describe it, I can build it.",
    lead: "I build",
    closing: "Don't see what you need? That's the point. Let's create something.",
    features: [
      {
        id: "animated-web-pages",
        phrase: "animated web pages",
        label: "Animated web pages",
        description:
          "Sites with motion that feels intentional, presence, not noise.",
      },
      {
        id: "web-pages",
        phrase: "web pages",
        label: "Web pages",
        description:
          "Clear, fast pages that carry your brand and convert visitors.",
      },
      {
        id: "landing-pages",
        phrase: "landing pages",
        label: "Landing pages",
        description:
          "Focused pages built to launch offers, waitlists, and campaigns.",
      },
      {
        id: "shops",
        phrase: "shops",
        label: "Shops",
        description:
          "Storefronts that sell with presence, from catalog to checkout.",
      },
      {
        id: "mobile-apps",
        phrase: "mobile apps",
        label: "Mobile apps",
        description:
          "Apps that feel native in the hand, calm, clear, and useful.",
      },
      {
        id: "personalized-software",
        phrase: "personalized software",
        label: "Personalized software",
        description:
          "Tools shaped around your process, never a reused template.",
      },
      {
        id: "ai-agents",
        phrase: "AI agents",
        label: "AI agents",
        description:
          "Agents that handle real work inside your workflows.",
      },
    ],
  },
  es: {
    headline: "Si puedes describirlo, puedo construirlo.",
    lead: "Construyo",
    closing: "¿No ves lo tuyo? De eso se trata, creemos algo.",
    features: [
      {
        id: "animated-web-pages",
        phrase: "páginas web animadas",
        label: "Páginas web animadas",
        description:
          "Sitios con movimiento intencional, presencia, no ruido.",
      },
      {
        id: "web-pages",
        phrase: "páginas web",
        label: "Páginas web",
        description:
          "Páginas claras y rápidas que cargan tu marca y convierten.",
      },
      {
        id: "landing-pages",
        phrase: "landing pages",
        label: "Landing pages",
        description:
          "Páginas enfocadas para lanzar ofertas, listas y campañas.",
      },
      {
        id: "shops",
        phrase: "tiendas",
        label: "Tiendas",
        description:
          "Tiendas que venden con presencia, del catálogo al checkout.",
      },
      {
        id: "mobile-apps",
        phrase: "apps para móviles",
        label: "Apps para móviles",
        description:
          "Apps que se sienten nativas en la mano, claras, útiles, sin ruido.",
      },
      {
        id: "personalized-software",
        phrase: "software a la medida",
        label: "Software a la medida",
        description:
          "Herramientas hechas a tu proceso, nunca una plantilla reciclada.",
      },
      {
        id: "ai-agents",
        phrase: "agentes de IA",
        label: "Agentes de IA",
        description:
          "Agentes que hacen trabajo real en tus flujos.",
      },
    ],
  },
} as const;

export function WhatWeBuild(): JSX.Element {
  const { locale } = useSite();
  const t = copy[locale];
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const gsap = ensureGsap();
    const reduced = prefersReducedMotion();

    const ctx = gsap.context(() => {
      const parts = section.querySelectorAll("[data-build-reveal]");
      if (reduced) {
        gsap.set(parts, { clearProps: "all" });
        return;
      }

      gsap.from(parts, {
        opacity: 0,
        y: 20,
        duration: 0.8,
        stagger: 0.08,
        ease: "power3.out",
        scrollTrigger: { trigger: section, start: "top 75%", once: true },
      });
    }, section);

    return () => ctx.revert();
  }, [locale]);

  return (
    <section
      ref={sectionRef}
      id="build"
      className="relative py-[clamp(5rem,12vw,10rem)]"
      aria-labelledby="build-heading"
    >
      <div className="mx-auto w-full max-w-[1200px] px-6 md:px-8">
        <h2
          data-build-reveal
          id="build-heading"
          className="max-w-2xl font-sans text-[clamp(1.75rem,4vw,3rem)] font-semibold leading-[1.1] tracking-tight text-ink"
        >
          {t.headline}
        </h2>

        <div className="mt-12 grid items-start gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)] lg:gap-16">
          <BuildFeatures features={t.features} headline={t.headline} lead={t.lead} />
        </div>

        <p data-build-reveal className="mt-12 text-base text-ink-2">
          <a
            href="#book"
            className="font-medium text-ink underline-offset-4 hover:underline"
          >
            {t.closing}
          </a>
        </p>
      </div>
    </section>
  );
}
