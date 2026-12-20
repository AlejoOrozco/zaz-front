"use client";

import {
  useEffect,
  useRef,
  useState,
  type FormEvent,
  type JSX,
} from "react";
import { RecaptchaNotice } from "@/components/recaptcha/recaptcha-notice";
import { useSite } from "@/components/shell/site-provider";
import { cn } from "@/lib/utils";
import {
  validateContactFields,
  type ContactFieldKey,
} from "@/lib/validation/fields";
import {
  CONTACT_QUESTIONS,
  CONTACT_WIZARD_STEPS,
  contactWizardCopy,
  type ContactAnswers,
  type ContactWizardStep,
  type QuestionStep,
} from "@/components/sections/contact-wizard-copy";
import { ReviewStepView } from "@/components/sections/contact-wizard-review";
import {
  QuestionStepView,
  WizardActions,
} from "@/components/sections/contact-wizard-steps";
import type { StepMotion } from "@/components/sections/step-direction";

export type { ContactAnswers, ContactWizardStep };

interface StepError {
  step: QuestionStep;
  message: string;
}

interface ContactWizardProps {
  step: ContactWizardStep;
  direction: StepMotion;
  onStepChange: (step: ContactWizardStep) => void;
  values: ContactAnswers;
  onChange: (field: ContactFieldKey, value: string) => void;
  fieldErrors: Partial<Record<ContactFieldKey, string>>;
  submitting: boolean;
  onSubmit: () => Promise<void>;
  onSendSuccess: () => void;
}

export function ContactWizard(props: ContactWizardProps): JSX.Element {
  const { locale, theme } = useSite();
  const copy = contactWizardCopy[locale];
  const sendBackground = theme === "dark" ? "#242426" : "#fafafa";
  const sendColor = theme === "dark" ? "#fafafa" : "#0a0a0a";
  const headingRef = useRef<HTMLHeadingElement>(null);
  const fieldRef = useRef<HTMLInputElement | HTMLTextAreaElement>(null);
  const isFirstStep = useRef(true);
  const [stepError, setStepError] = useState<StepError | null>(null);

  useEffect(() => {
    if (isFirstStep.current) {
      isFirstStep.current = false;
      return;
    }
    const target =
      props.step === "review" ? headingRef.current : fieldRef.current;
    target?.focus({ preventScroll: true });
  }, [props.step]);

  function goToStep(next: ContactWizardStep): void {
    setStepError(null);
    props.onStepChange(next);
  }

  function advance(event: FormEvent<HTMLFormElement>): void {
    event.preventDefault();
    if (props.submitting) return;
    if (props.step === "review") return;
    const failure = validateContactFields(props.values, copy.fields)[props.step];
    if (failure) {
      setStepError({ step: props.step, message: failure });
      return;
    }
    const next = CONTACT_WIZARD_STEPS[stepIndex(props.step) + 1];
    if (next) goToStep(next);
  }

  const questionStep = props.step === "review" ? null : props.step;
  const localError =
    questionStep !== null && stepError?.step === questionStep
      ? stepError.message
      : null;
  const visibleError =
    questionStep === null
      ? undefined
      : (localError ?? props.fieldErrors[questionStep]);

  return (
    <form className="flex flex-col" noValidate onSubmit={advance}>
      <p className="text-sm text-invert-fg/55">{copy.promise}</p>
      <Progress
        label={copy.progress}
        step={props.step}
        names={{
          name: copy.name,
          email: copy.email,
          phone: copy.phone,
          message: copy.message,
        }}
        onStepChange={goToStep}
      />
      <div
        key={props.step}
        className={cn(
          "mt-6",
          props.direction === "forward"
            ? "contact-step-forward"
            : "contact-step-back",
        )}
      >
        {questionStep === null ? (
          <ReviewStepView
            headingRef={headingRef}
            values={props.values}
            copy={copy}
            onEdit={goToStep}
          />
        ) : (
          <QuestionStepView
            step={questionStep}
            headingRef={headingRef}
            fieldRef={fieldRef}
            value={props.values[questionStep]}
            error={visibleError}
            copy={copy}
            onChange={(value) => {
              setStepError(null);
              props.onChange(questionStep, value);
            }}
          />
        )}
      </div>
      <div className="pt-8">
        <WizardActions
          step={props.step}
          submitting={props.submitting}
          messageEmpty={props.values.message.trim().length === 0}
          copy={copy}
          sendBackground={sendBackground}
          sendColor={sendColor}
          sendWidth={locale === "es" ? 220 : 176}
          onSend={props.onSubmit}
          onSendSuccess={props.onSendSuccess}
          onBack={() => {
            const previous = CONTACT_WIZARD_STEPS[stepIndex(props.step) - 1];
            if (previous) goToStep(previous);
          }}
        />
        <RecaptchaNotice className="mt-4 text-center text-invert-fg/40" />
      </div>
    </form>
  );
}

function stepIndex(step: ContactWizardStep): number {
  return CONTACT_WIZARD_STEPS.indexOf(step);
}

function Progress({
  label,
  step,
  names,
  onStepChange,
}: {
  label: string;
  step: ContactWizardStep;
  names: Record<QuestionStep, string>;
  onStepChange: (step: ContactWizardStep) => void;
}): JSX.Element {
  const current = stepIndex(step);
  return (
    <nav aria-label={label} className="mt-6">
      <ol className="flex gap-2">
        {CONTACT_QUESTIONS.map((key, index) => {
          const filled = index <= Math.min(current, CONTACT_QUESTIONS.length - 1);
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
                <span className="relative block h-0.5 overflow-hidden rounded-full bg-invert-fg/15">
                  <span
                    className="absolute inset-0 origin-left bg-invert-fg transition-transform duration-300 ease-[cubic-bezier(0.23,1,0.32,1)] motion-reduce:transition-none"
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
