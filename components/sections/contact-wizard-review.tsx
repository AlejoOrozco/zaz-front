"use client";

import type { JSX, RefObject } from "react";
import { PrivacyConsent } from "@/components/legal/privacy-consent";
import { cn } from "@/lib/utils";
import type {
  ContactAnswers,
  ContactWizardCopy,
  QuestionStep,
} from "@/components/sections/contact-wizard-copy";

export function ReviewStepView({
  headingRef,
  values,
  copy,
  onEdit,
  privacyAccepted,
  privacyError,
  onPrivacyChange,
}: {
  headingRef: RefObject<HTMLHeadingElement | null>;
  values: ContactAnswers;
  copy: ContactWizardCopy;
  onEdit: (step: QuestionStep) => void;
  privacyAccepted: boolean;
  privacyError: string | null;
  onPrivacyChange: (accepted: boolean) => void;
}): JSX.Element {
  return (
    <div>
      <h2
        ref={headingRef}
        id="contact-heading"
        tabIndex={-1}
        className="max-w-xl font-sans text-[clamp(1.75rem,4vw,2.6rem)] font-semibold leading-[1.08] tracking-tight outline-none"
      >
        {copy.reviewQ}
      </h2>
      <p className="mt-2 text-sm text-invert-fg/55">{copy.reviewSub}</p>
      <ReviewList values={values} copy={copy} onEdit={onEdit} />
      <div className="mt-5">
        <PrivacyConsent
          inputId="contact-privacy-consent"
          errorId="contact-privacy-error"
          tone="invert"
          checked={privacyAccepted}
          error={privacyError ?? undefined}
          onCheckedChange={onPrivacyChange}
        />
      </div>
    </div>
  );
}

function ReviewList({
  values,
  copy,
  onEdit,
}: {
  values: ContactAnswers;
  copy: ContactWizardCopy;
  onEdit: (step: QuestionStep) => void;
}): JSX.Element {
  const rows = reviewRows(values, copy);
  return (
    <dl className="mt-6">
      {rows.map((row) => (
        <div
          key={row.step}
          className="flex items-baseline gap-4 border-b border-invert-fg/12 py-3"
        >
          <dt className="w-28 shrink-0 text-[0.65rem] uppercase tracking-[0.12em] text-invert-fg/40">
            {row.label}
          </dt>
          <dd
            className={cn(
              "min-w-0 flex-1 text-sm",
              row.muted ? "text-invert-fg/40" : "text-invert-fg",
              row.step === "message"
                ? "line-clamp-2 whitespace-pre-wrap"
                : "truncate",
            )}
          >
            {row.value}
          </dd>
          <button
            type="button"
            aria-label={`${copy.edit} ${row.label}`}
            className="shrink-0 text-xs text-invert-fg/50 underline decoration-invert-fg/25 underline-offset-4 transition-colors duration-150 ease-out hover:text-invert-fg"
            onClick={() => onEdit(row.step)}
          >
            {copy.edit}
          </button>
        </div>
      ))}
    </dl>
  );
}

function reviewRows(
  values: ContactAnswers,
  copy: ContactWizardCopy,
): readonly {
  step: QuestionStep;
  label: string;
  value: string;
  muted: boolean;
}[] {
  const message = values.message.trim();
  return [
    { step: "name", label: copy.name, value: values.name, muted: false },
    { step: "email", label: copy.email, value: values.email, muted: false },
    { step: "phone", label: copy.phone, value: values.phone, muted: false },
    {
      step: "message",
      label: copy.message,
      value: message || copy.noMessage,
      muted: message.length === 0,
    },
  ];
}
