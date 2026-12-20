"use client";

import {
  useEffect,
  useRef,
  useState,
  type FormEvent,
  type JSX,
  type RefObject,
} from "react";
import { RecaptchaNotice } from "@/components/recaptcha/recaptcha-notice";
import { PrivacyNotice } from "@/components/legal/privacy-notice";
import { useSite } from "@/components/shell/site-provider";
import { FoldSend } from "@/components/ui/fold-send";
import {
  contactWizardCopy,
  type ContactWizardCopy,
} from "@/components/sections/contact-wizard-copy";
import { cn } from "@/lib/utils";
import {
  FIELD_LIMITS,
  sanitizePersonField,
  validatePersonFields,
  type PersonFieldKey,
} from "@/lib/validation/fields";
import type { StepMotion } from "@/components/sections/step-direction";

export const BOOKING_WIZARD_STEPS = ["name", "email", "phone", "review"] as const;

export type BookingWizardStep = (typeof BOOKING_WIZARD_STEPS)[number];
type QuestionStep = Exclude<BookingWizardStep, "review">;

const QUESTIONS: readonly QuestionStep[] = ["name", "email", "phone"];

const localCopy = {
  en: { noSlot: "Choose an open time on the clock.", time: "Time" },
  es: { noSlot: "Elige un horario libre en el reloj.", time: "Horario" },
} as const;

const fieldClassName =
  "mt-5 w-full border-0 border-b bg-transparent px-0 py-3 text-[clamp(1.15rem,2vw,1.45rem)] font-medium tracking-tight text-ink outline-none transition-[border-color] duration-200 ease-out";

interface StepError {
  step: QuestionStep;
  message: string;
}

export function BookingWizard({
  step,
  direction,
  onStepChange,
  values,
  onChange,
  fieldErrors,
  slotLabel,
  submitError,
  submitting,
  sendLabel,
  pendingLabel,
  successLabel,
  retryLabel,
  onSubmit,
  onSendSuccess,
}: {
  step: BookingWizardStep;
  direction: StepMotion;
  onStepChange: (step: BookingWizardStep) => void;
  values: Record<QuestionStep, string>;
  onChange: (field: QuestionStep, value: string) => void;
  fieldErrors: Partial<Record<PersonFieldKey, string>>;
  slotLabel: string | null;
  submitError: string | null;
  submitting: boolean;
  sendLabel: string;
  pendingLabel: string;
  successLabel: string;
  retryLabel: string;
  onSubmit: () => Promise<void>;
  onSendSuccess: () => void;
}): JSX.Element {
  const { locale, theme } = useSite();
  const shared = contactWizardCopy[locale];
  const local = localCopy[locale];
  const headingRef = useRef<HTMLHeadingElement>(null);
  const fieldRef = useRef<HTMLInputElement>(null);
  const isFirstStep = useRef(true);
  const [stepError, setStepError] = useState<StepError | null>(null);
  const sendBackground = theme === "dark" ? "#f5f5f6" : "#0a0a0a";
  const sendColor = theme === "dark" ? "#0a0a0a" : "#fafafa";

  useEffect(() => {
    if (isFirstStep.current) {
      isFirstStep.current = false;
      return;
    }
    const target = step === "review" ? headingRef.current : fieldRef.current;
    target?.focus({ preventScroll: true });
  }, [step]);

  function goToStep(next: BookingWizardStep): void {
    setStepError(null);
    onStepChange(next);
  }

  function advance(event: FormEvent<HTMLFormElement>): void {
    event.preventDefault();
    if (submitting || step === "review") return;
    const failure = validatePersonFields(values, shared.fields)[step];
    if (failure) {
      setStepError({ step, message: failure });
      return;
    }
    const next = BOOKING_WIZARD_STEPS[BOOKING_WIZARD_STEPS.indexOf(step) + 1];
    if (next) goToStep(next);
  }

  const localError =
    step !== "review" && stepError?.step === step ? stepError.message : null;
  const visibleError =
    step === "review" ? undefined : (localError ?? fieldErrors[step]);

  return (
    <form className="flex min-w-0 flex-col" noValidate onSubmit={advance}>
      <p className="text-sm text-ink-3">{shared.promise}</p>
      <p className="mt-2 text-sm text-ink-2">{slotLabel ?? local.noSlot}</p>
      <Progress
        label={shared.progress}
        step={step}
        names={{ name: shared.name, email: shared.email, phone: shared.phone }}
        onStepChange={goToStep}
      />
      <div
        key={step}
        className={cn(
          "mt-6",
          direction === "forward" ? "contact-step-forward" : "contact-step-back",
        )}
      >
        {step === "review" ? (
          <ReviewStep
            headingRef={headingRef}
            values={values}
            slotLabel={slotLabel}
            timeLabel={local.time}
            noSlot={local.noSlot}
            submitError={submitError}
            shared={shared}
            onEdit={goToStep}
          />
        ) : (
          <QuestionStep
            step={step}
            headingRef={headingRef}
            fieldRef={fieldRef}
            value={values[step]}
            error={visibleError}
            shared={shared}
            onChange={(value) => {
              setStepError(null);
              onChange(step, sanitizePersonField(step, value));
            }}
          />
        )}
      </div>
      <WizardActions
        step={step}
        submitting={submitting}
        canSend={slotLabel !== null}
        sendLabel={sendLabel}
        pendingLabel={pendingLabel}
        successLabel={successLabel}
        retryLabel={retryLabel}
        continueLabel={shared.continue}
        backLabel={shared.back}
        sendBackground={sendBackground}
        sendColor={sendColor}
        sendWidth={locale === "es" ? 248 : 210}
        onSubmit={onSubmit}
        onSendSuccess={onSendSuccess}
        onBack={() => {
          const previous =
            BOOKING_WIZARD_STEPS[BOOKING_WIZARD_STEPS.indexOf(step) - 1];
          if (previous) goToStep(previous);
        }}
      />
    </form>
  );
}

function Progress({
  label,
  step,
  names,
  onStepChange,
}: {
  label: string;
  step: BookingWizardStep;
  names: Record<QuestionStep, string>;
  onStepChange: (step: BookingWizardStep) => void;
}): JSX.Element {
  const current = BOOKING_WIZARD_STEPS.indexOf(step);
  return (
    <nav aria-label={label} className="mt-6">
      <ol className="flex gap-2">
        {QUESTIONS.map((key, index) => {
          const filled = index <= Math.min(current, QUESTIONS.length - 1);
          const canReturn = index < current;
          return (
            <li key={key} className="flex-1">
              <button
                type="button"
                disabled={!canReturn}
                aria-label={names[key]}
                aria-current={index === current ? "step" : undefined}
                onClick={() => onStepChange(key)}
                className="block w-full py-3 disabled:cursor-default"
              >
                <span className="relative block h-0.5 overflow-hidden rounded-full bg-ink/15">
                  <span
                    className="absolute inset-0 origin-left bg-ink transition-transform duration-300 ease-[cubic-bezier(0.23,1,0.32,1)] motion-reduce:transition-none"
                    style={{ transform: filled ? "scaleX(1)" : "scaleX(0)" }}
                  />
                </span>
              </button>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

function QuestionStep({
  step,
  headingRef,
  fieldRef,
  value,
  error,
  shared,
  onChange,
}: {
  step: QuestionStep;
  headingRef: RefObject<HTMLHeadingElement | null>;
  fieldRef: RefObject<HTMLInputElement | null>;
  value: string;
  error?: string;
  shared: ContactWizardCopy;
  onChange: (value: string) => void;
}): JSX.Element {
  const prompt = promptFor(step, shared);
  const invalid = Boolean(error);
  return (
    <div>
      <h3
        ref={headingRef}
        tabIndex={-1}
        className="font-sans text-[clamp(1.45rem,2vw,1.85rem)] font-semibold leading-[1.12] tracking-tight text-ink outline-none"
      >
        {prompt.question}
      </h3>
      <label htmlFor={`booking-${step}`} className="sr-only">
        {prompt.question}
      </label>
      <input
        ref={fieldRef}
        id={`booking-${step}`}
        type={prompt.type}
        value={value}
        maxLength={FIELD_LIMITS[step]}
        autoComplete={prompt.autoComplete}
        inputMode={prompt.inputMode}
        aria-invalid={invalid}
        aria-describedby={
          invalid
            ? "booking-step-error"
            : value.trim()
              ? undefined
              : "booking-step-example"
        }
        onChange={(event) => onChange(event.target.value)}
        className={cn(
          fieldClassName,
          invalid ? "border-ink" : "border-ink/20 focus:border-ink",
        )}
      />
      <div className="mt-3 min-h-12 text-sm leading-relaxed">
        {error ? (
          <p id="booking-step-error" className="text-ink" role="alert">
            {error}
          </p>
        ) : (
          <p
            id="booking-step-example"
            className={cn(
              "text-ink-3 transition-opacity duration-200 ease-out",
              value.trim() ? "opacity-0" : "opacity-100",
            )}
            aria-hidden={value.trim().length > 0}
          >
            {shared.exampleLead}{" "}
            <span className="text-ink-2">{prompt.example}</span>
            {step === "phone" ? ` · ${shared.phoneNote}` : null}
          </p>
        )}
      </div>
    </div>
  );
}

function ReviewStep({
  headingRef,
  values,
  slotLabel,
  timeLabel,
  noSlot,
  submitError,
  shared,
  onEdit,
}: {
  headingRef: RefObject<HTMLHeadingElement | null>;
  values: Record<QuestionStep, string>;
  slotLabel: string | null;
  timeLabel: string;
  noSlot: string;
  submitError: string | null;
  shared: ContactWizardCopy;
  onEdit: (step: QuestionStep) => void;
}): JSX.Element {
  const rows: readonly { key: string; label: string; value: string; step?: QuestionStep }[] = [
    { key: "time", label: timeLabel, value: slotLabel ?? noSlot },
    { key: "name", label: shared.name, value: values.name, step: "name" },
    { key: "email", label: shared.email, value: values.email, step: "email" },
    { key: "phone", label: shared.phone, value: values.phone, step: "phone" },
  ];
  return (
    <div>
      <h3
        ref={headingRef}
        tabIndex={-1}
        className="font-sans text-[clamp(1.45rem,2vw,1.85rem)] font-semibold leading-[1.12] tracking-tight text-ink outline-none"
      >
        {shared.reviewQ}
      </h3>
      <p className="mt-2 text-sm text-ink-3">{shared.reviewSub}</p>
      <dl className="mt-5">
        {rows.map((row) => {
          const answerStep = row.step;
          return (
            <div
              key={row.key}
              className="flex items-baseline gap-3 border-b border-line py-3"
            >
              <dt className="w-20 shrink-0 text-[0.65rem] uppercase tracking-[0.12em] text-ink-3">
                {row.label}
              </dt>
              <dd
                className={cn(
                  "min-w-0 flex-1 truncate text-sm",
                  row.key === "time" && !slotLabel ? "text-ink-3" : "text-ink",
                )}
              >
                {row.value}
              </dd>
              {answerStep ? (
                <button
                  type="button"
                  aria-label={`${shared.edit} ${row.label}`}
                  className="shrink-0 text-xs text-ink-2 underline decoration-ink/25 underline-offset-4 transition-colors duration-150 hover:text-ink"
                  onClick={() => onEdit(answerStep)}
                >
                  {shared.edit}
                </button>
              ) : null}
            </div>
          );
        })}
      </dl>
      {submitError ? (
        <p className="mt-4 text-sm leading-relaxed text-ink" role="alert">
          {submitError}
        </p>
      ) : null}
    </div>
  );
}

function WizardActions(props: {
  step: BookingWizardStep;
  submitting: boolean;
  canSend: boolean;
  sendLabel: string;
  pendingLabel: string;
  successLabel: string;
  retryLabel: string;
  continueLabel: string;
  backLabel: string;
  sendBackground: string;
  sendColor: string;
  sendWidth: number;
  onSubmit: () => Promise<void>;
  onSendSuccess: () => void;
  onBack: () => void;
}): JSX.Element {
  return (
    <div className="pt-6">
      {props.step === "review" ? <PrivacyNotice className="mb-4" /> : null}
      <div className="flex items-center justify-between gap-4">
        {props.step === "name" ? (
          <span />
        ) : (
          <button
            type="button"
            onClick={props.onBack}
            disabled={props.submitting}
            className="text-sm text-ink-2 transition-[color,transform] duration-150 ease-out hover:text-ink active:scale-[0.97] disabled:cursor-not-allowed disabled:opacity-40"
          >
            {props.backLabel}
          </button>
        )}
        {props.step === "review" ? (
          <FoldSend
            onSend={props.onSubmit}
            onSuccess={props.onSendSuccess}
            label={props.sendLabel}
            pendingLabel={props.pendingLabel}
            successLabel={props.successLabel}
            retryLabel={props.retryLabel}
            background={props.sendBackground}
            color={props.sendColor}
            width={props.sendWidth}
            disabled={!props.canSend}
          />
        ) : (
          <div className="flex items-center gap-3">
            <span className="hidden text-xs tracking-wide text-ink-3 md:inline">
              Enter
            </span>
            <button
              type="submit"
              className="inline-flex h-10 items-center justify-center rounded-full bg-ink px-6 text-sm font-medium text-paper transition-transform duration-150 ease-out active:scale-[0.97]"
            >
              {props.continueLabel}
            </button>
          </div>
        )}
      </div>
      {props.step === "review" ? (
        <RecaptchaNotice className="mt-3 text-ink-3" />
      ) : null}
    </div>
  );
}

function promptFor(
  step: QuestionStep,
  shared: ContactWizardCopy,
): {
  question: string;
  example: string;
  type: "text" | "email" | "tel";
  autoComplete: string;
  inputMode?: "email" | "numeric";
} {
  if (step === "name") {
    return {
      question: shared.nameQ,
      example: shared.nameExample,
      type: "text",
      autoComplete: "name",
    };
  }
  if (step === "email") {
    return {
      question: shared.emailQ,
      example: shared.emailExample,
      type: "email",
      autoComplete: "email",
      inputMode: "email",
    };
  }
  return {
    question: shared.phoneQ,
    example: shared.phoneExample,
    type: "tel",
    autoComplete: "tel",
    inputMode: "numeric",
  };
}
