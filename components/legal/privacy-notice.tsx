"use client";

import Link from "next/link";
import type { JSX } from "react";
import { useSite } from "@/components/shell/site-provider";
import { cn } from "@/lib/utils";

const copy = {
  en: {
    before: "By continuing, you confirm that you are aware of the Terms and conditions and the ",
    policy: "Personal data policy",
    after: ".",
  },
  es: {
    before: "Al continuar, confirmas que conoces los Términos y condiciones y la ",
    policy: "Política de tratamiento de datos personales",
    after: ".",
  },
} as const;

const tones = {
  default: {
    text: "text-ink-2",
    link: "text-ink underline decoration-ink/30 underline-offset-2 transition-colors duration-150 ease-out hover:decoration-ink",
  },
  invert: {
    text: "text-invert-fg/65",
    link: "text-invert-fg underline decoration-invert-fg/35 underline-offset-2 transition-colors duration-150 ease-out hover:decoration-invert-fg",
  },
} as const;

export type PrivacyNoticeTone = keyof typeof tones;

export function PrivacyNotice({
  tone = "default",
  className,
}: {
  tone?: PrivacyNoticeTone;
  className?: string;
}): JSX.Element {
  const { locale } = useSite();
  const t = copy[locale];
  const colors = tones[tone];

  return (
    <p className={cn("text-sm leading-snug", colors.text, className)}>
      {t.before}
      <Link
        href="/privacy"
        target="_blank"
        rel="noopener noreferrer"
        className={colors.link}
      >
        {t.policy}
      </Link>
      {t.after}
    </p>
  );
}
