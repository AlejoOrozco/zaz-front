"use client";

import type { JSX, RefObject } from "react";
import { FoldSend } from "@/components/ui/fold-send";
import { FIELD_LIMITS } from "@/lib/validation/fields";
import { cn } from "@/lib/utils";
import type {
  ContactWizardCopy,
  ContactWizardStep,
  QuestionStep,
} from "@/components/sections/contact-wizard-copy";

const fieldClassName =
  "mt-6 w-full border-0 border-b bg-transparent px-0 py-3 text-[clamp(1.2rem,2.2vw,1.65rem)] font-medium tracking-tight outline-none transition-[border-color] duration-200 ease-out";

export function QuestionStepView({
  step,
  headingRef,
  fieldRef,
  value,
  error,
  copy,
  onChange,
}: {
  step: QuestionStep;
  headingRef: RefObject<HTMLHeadingElement | null>;
  fieldRef: RefObject<HTMLInputElement | HTMLTextAreaElement | null>;
  value: string;
  error?: string;
  copy: ContactWizardCopy;
  onChange: (value: string) => void;
}): JSX.Element {
  const prompt = promptFor(step, copy);
  const invalid = Boolean(error);
  const border = invalid
    ? "border-paper"
    : "border-invert-fg/20 focus:border-invert-fg";

  return (
    <div>
      {step === "message" ? (
        <p className="text-[0.65rem] uppercase tracking-[0.14em] text-invert-fg/70">
          {copy.optional}
        </p>
      ) : null}
      <h3
        ref={headingRef}
        id="contact-heading"
        tabIndex={-1}
        className="max-w-xl font-sans text-[clamp(1.35rem,3vw,1.85rem)] font-semibold leading-[1.15] tracking-tight outline-none"
      >
        {prompt.question}
      </h3>
      <label htmlFor={`contact-${step}`} className="sr-only">
        {prompt.question}
      </label>
      <AnswerField
        step={step}
        fieldRef={fieldRef}
        value={value}
        invalid={invalid}
        prompt={prompt}
        border={border}
        onChange={onChange}
      />
      <StepHint
        step={step}
        value={value}
        error={error}
        example={prompt.example}
        copy={copy}
      />
    </div>
  );
}

function AnswerField({
  step,
  fieldRef,
  value,
  invalid,
  prompt,
  border,
  onChange,
}: {
  step: QuestionStep;
  fieldRef: RefObject<HTMLInputElement | HTMLTextAreaElement | null>;
  value: string;
  invalid: boolean;
  prompt: StepPrompt;
  border: string;
  onChange: (value: string) => void;
}): JSX.Element {
  const describedBy = describedById(invalid, value);
  if (step === "message") {
    return (
      <textarea
        ref={(node) => {
          fieldRef.current = node;
        }}
        id={`contact-${step}`}
        value={value}
        rows={3}
        maxLength={FIELD_LIMITS.message}
        aria-invalid={invalid}
        aria-describedby={describedBy}
        onChange={(event) => onChange(event.target.value)}
        className={cn(fieldClassName, border, "resize-none leading-snug")}
      />
    );
  }
  return (
    <input
      ref={(node) => {
        fieldRef.current = node;
      }}
      id={`contact-${step}`}
      type={prompt.type}
      value={value}
      maxLength={FIELD_LIMITS[step]}
      autoComplete={prompt.autoComplete}
      inputMode={prompt.inputMode}
      aria-invalid={invalid}
      aria-describedby={describedBy}
      onChange={(event) => onChange(event.target.value)}
      className={cn(fieldClassName, border)}
    />
  );
}

function StepHint({
  step,
  value,
  error,
  example,
  copy,
}: {
  step: QuestionStep;
  value: string;
  error?: string;
  example: string;
  copy: ContactWizardCopy;
}): JSX.Element {
  return (
    <div className="mt-3 min-h-12 text-sm leading-relaxed">
      {error ? (
        <p id="contact-step-error" className="text-paper" role="alert">
          {error}
        </p>
      ) : (
        <p
          id="contact-step-example"
          className={cn(
            "text-invert-fg/70 transition-opacity duration-200 ease-out",
            value.trim() ? "opacity-0" : "opacity-100",
          )}
          aria-hidden={value.trim().length > 0}
        >
          {copy.exampleLead}{" "}
          <span className="text-invert-fg/70">{example}</span>
          {step === "phone" ? ` · ${copy.phoneNote}` : null}
        </p>
      )}
    </div>
  );
}

export function WizardActions({
  step,
  submitting,
  messageEmpty,
  copy,
  sendBackground,
  sendColor,
  sendWidth,
  onSend,
  onSendSuccess,
  onBack,
}: {
  step: ContactWizardStep;
  submitting: boolean;
  messageEmpty: boolean;
  copy: ContactWizardCopy;
  sendBackground: string;
  sendColor: string;
  sendWidth: number;
  onSend: () => Promise<void>;
  onSendSuccess: () => void;
  onBack: () => void;
}): JSX.Element {
  return (
    <div className="flex items-center justify-between gap-4">
      {step === "name" ? (
        <span />
      ) : (
        <button
          type="button"
          onClick={onBack}
          disabled={submitting}
          className="text-sm text-invert-fg/70 transition-[color,transform] duration-150 ease-out hover:text-invert-fg active:scale-[0.97] disabled:cursor-not-allowed disabled:opacity-40"
        >
          {copy.back}
        </button>
      )}
      {step === "review" ? (
        <FoldSend
          onSend={onSend}
          onSuccess={onSendSuccess}
          label={copy.send}
          pendingLabel={copy.sending}
          successLabel={copy.sent}
          retryLabel={copy.retry}
          background={sendBackground}
          color={sendColor}
          width={sendWidth}
        />
      ) : (
        <div className="flex items-center gap-3">
          {step !== "message" ? (
            <span className="hidden text-xs tracking-wide text-invert-fg/35 md:inline">
              Enter
            </span>
          ) : null}
          <button
            type="submit"
            className="inline-flex h-10 items-center justify-center rounded-full bg-invert-fg px-6 text-sm font-medium text-invert-bg transition-transform duration-150 ease-out active:scale-[0.97]"
          >
            {actionLabel(step, messageEmpty, copy)}
          </button>
        </div>
      )}
    </div>
  );
}

function actionLabel(
  step: ContactWizardStep,
  messageEmpty: boolean,
  copy: ContactWizardCopy,
): string {
  if (step === "message" && messageEmpty) return copy.skip;
  return copy.continue;
}

interface StepPrompt {
  question: string;
  example: string;
  type: "text" | "email" | "tel";
  autoComplete: string;
  inputMode?: "email" | "numeric";
}

function promptFor(step: QuestionStep, copy: ContactWizardCopy): StepPrompt {
  if (step === "name") {
    return {
      question: copy.nameQ,
      example: copy.nameExample,
      type: "text",
      autoComplete: "name",
    };
  }
  if (step === "email") {
    return {
      question: copy.emailQ,
      example: copy.emailExample,
      type: "email",
      autoComplete: "email",
      inputMode: "email",
    };
  }
  if (step === "phone") {
    return {
      question: copy.phoneQ,
      example: copy.phoneExample,
      type: "tel",
      autoComplete: "tel",
      inputMode: "numeric",
    };
  }
  return {
    question: copy.messageQ,
    example: copy.messageExample,
    type: "text",
    autoComplete: "off",
  };
}

function describedById(invalid: boolean, value: string): string | undefined {
  if (invalid) return "contact-step-error";
  if (value.trim()) return undefined;
  return "contact-step-example";
}
