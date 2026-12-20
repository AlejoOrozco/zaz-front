"use client";

import { usePathname } from "next/navigation";
import type { JSX } from "react";
import { useSite } from "@/components/shell/site-provider";
import { ZazLogo } from "@/components/brand/zaz-logo";
import { ZazMark } from "@/components/brand/zaz-mark";

const copy = {
  en: {
    tagline:
      "Websites, shops, custom software, and AI agents for entrepreneurs and small businesses in the Oriente Antioqueño.",
    navigate: "Navigate",
    contact: "Contact",
    who: "Who is my work for?",
    build: "What I build",
    why: "How I work",
    trust: "Why trust me",
    budget: "Budget",
    offer: "What it includes",
    founder: "Founder",
    book: "Book a call",
    place: "Rionegro, Marinilla, El Carmen de Viboral, Guarne, and eastern Antioquia.",
    founded: "Founded by Alejandro Gómez Orozco.",
    copyright: "All rights reserved.",
  },
  es: {
    tagline:
      "Páginas, tiendas, software a la medida y agentes de IA para emprendedores y negocios pequeños del Oriente Antioqueño.",
    navigate: "Navegar",
    contact: "Contacto",
    who: "Para quiénes",
    build: "Qué construyo",
    why: "Cómo trabajo",
    trust: "Por qué confiar",
    budget: "Presupuesto",
    offer: "Qué incluye",
    founder: "Fundador",
    book: "Agenda una llamada",
    place: "Rionegro, Marinilla, El Carmen de Viboral, Guarne y el Oriente antioqueño.",
    founded: "Fundada por Alejandro Gómez Orozco.",
    copyright: "Todos los derechos reservados.",
  },
} as const;

export function Footer(): JSX.Element {
  const { locale, setLocale } = useSite();
  const t = copy[locale];
  const year = new Date().getFullYear();
  const pathname = usePathname();
  const isHome = pathname === "/";
  const homeHref = (hash: string): string => (isHome ? hash : `/${hash}`);

  return (
    <footer className="relative overflow-hidden border-t border-line">
      <div
        className="pointer-events-none absolute -bottom-10 left-1/2 flex -translate-x-1/2 items-center gap-[0.12em] font-sans text-[min(32vw,14rem)] font-semibold tracking-tight text-ink/[0.03] select-none"
        aria-hidden="true"
      >
        <ZazMark className="h-[0.72em] w-auto" />
        <span>zaz</span>
      </div>

      <div className="relative mx-auto grid w-full max-w-[1200px] gap-12 px-6 py-16 md:grid-cols-[1.4fr_1fr_1fr] md:px-8 md:py-20">
        <div>
          <ZazLogo />
          <p className="mt-3 max-w-xs text-sm leading-relaxed text-ink-2">
            {t.tagline}
          </p>
          <p className="mt-3 max-w-xs text-sm leading-relaxed text-ink-2">
            {t.place}
          </p>
        </div>

        <div>
          <p className="font-sans text-[0.75rem] uppercase tracking-[0.14em] text-ink-3">
            {t.navigate}
          </p>
          <ul className="mt-4 space-y-2 text-sm text-ink-2">
            <li>
              <a href={homeHref("#who")} className="transition-colors hover:text-ink">
                {t.who}
              </a>
            </li>
            <li>
              <a href={homeHref("#why")} className="transition-colors hover:text-ink">
                {t.why}
              </a>
            </li>
            <li>
              <a href={homeHref("#build")} className="transition-colors hover:text-ink">
                {t.build}
              </a>
            </li>
            <li>
              <a href={homeHref("#trust")} className="transition-colors hover:text-ink">
                {t.trust}
              </a>
            </li>
            <li>
              <a href={homeHref("#budget")} className="transition-colors hover:text-ink">
                {t.budget}
              </a>
            </li>
            <li>
              <a href={homeHref("#offer")} className="transition-colors hover:text-ink">
                {t.offer}
              </a>
            </li>
            <li>
              <a href={homeHref("#founder")} className="transition-colors hover:text-ink">
                {t.founder}
              </a>
            </li>
            <li>
              <a href={homeHref("#book")} className="transition-colors hover:text-ink">
                {t.book}
              </a>
            </li>
          </ul>
        </div>

        <div>
          <p className="font-sans text-[0.75rem] uppercase tracking-[0.14em] text-ink-3">
            {t.contact}
          </p>
          <ul className="mt-4 space-y-2 text-sm text-ink-2">
            <li>
              <a href={homeHref("#contact")} className="transition-colors hover:text-ink">
                {t.contact}
              </a>
            </li>
            <li>
              <a href={homeHref("#book")} className="transition-colors hover:text-ink">
                {t.book}
              </a>
            </li>
          </ul>

          <div
            className="mt-6 flex items-center gap-1 text-sm text-ink-2"
            role="group"
            aria-label="Language"
          >
            <button
              type="button"
              onClick={() => setLocale("en")}
              className={locale === "en" ? "font-medium text-ink" : "hover:text-ink"}
              aria-pressed={locale === "en"}
            >
              EN
            </button>
            <span className="text-ink-3" aria-hidden="true">
              |
            </span>
            <button
              type="button"
              onClick={() => setLocale("es")}
              className={locale === "es" ? "font-medium text-ink" : "hover:text-ink"}
              aria-pressed={locale === "es"}
            >
              ES
            </button>
          </div>
        </div>
      </div>

      <div className="relative border-t border-line">
        <div className="mx-auto flex w-full max-w-[1200px] flex-col gap-3 px-6 pt-6 pb-32 text-sm text-ink-3 sm:flex-row sm:items-center sm:justify-between sm:gap-6 md:px-8">
          <p className="max-w-3xl text-pretty leading-relaxed" suppressHydrationWarning>
            © {year} zaz. {t.copyright} {t.founded}
          </p>
          <a
            href={isHome ? "#top" : "/"}
            className="shrink-0 transition-colors hover:text-ink"
          >
            ↑ Top
          </a>
        </div>
      </div>
    </footer>
  );
}
