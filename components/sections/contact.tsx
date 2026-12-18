"use client";

import { useEffect, useRef, useState, type JSX } from "react";
import { ApiRequestError, createContact } from "@/lib/api/client";
import { useRecaptchaToken } from "@/components/recaptcha/use-recaptcha-token";
import { FadeSwap } from "@/components/motion/fade-swap";
import { ContactSphere } from "@/components/ui/contact-sphere";
import { useSite } from "@/components/shell/site-provider";
import { RECAPTCHA_ACTIONS } from "@/lib/recaptcha/config";
import {
  sanitizeContactField,
  validateContactFields,
  type ContactFieldKey,
} from "@/lib/validation/fields";
import { fieldMessagesByLocale } from "@/lib/validation/field-messages";
import {
  ContactWizard,
  type ContactAnswers,
  type ContactWizardStep,
} from "@/components/sections/contact-wizard";
import { CONTACT_WIZARD_STEPS } from "@/components/sections/contact-wizard-copy";
import {
  stepDirection,
  type StepMotion,
} from "@/components/sections/step-direction";

const copy = {
  en: {
    heading: "Write to me.",
    success: "Thanks, your message was received. I'll reply soon.",
    another: "Send another message",
    sphereLabel: "contact.",
    fields: fieldMessagesByLocale.en,
  },
  es: {
    heading: "Escríbeme.",
    success: "Gracias, recibimos tu mensaje. Te respondo pronto.",
    another: "Enviar otro mensaje",
    sphereLabel: "contacto",
    fields: fieldMessagesByLocale.es,
  },
} as const;

const FIELD_ORDER = ["name", "email", "phone", "message"] as const;

export function Contact(): JSX.Element {
  const { locale } = useSite();
  const t = copy[locale];
  const { getRecaptchaToken } = useRecaptchaToken();

  const [step, setStep] = useState<ContactWizardStep>("name");
  const [direction, setDirection] = useState<StepMotion>("forward");
  const [answers, setAnswers] = useState<ContactAnswers>({
    name: "",
    email: "",
    phone: "",
    message: "",
  });
  const [fieldErrors, setFieldErrors] = useState<
    Partial<Record<ContactFieldKey, string>>
  >({});
  const [submitting, setSubmitting] = useState(false);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const deliveredMessage = useRef<string | null>(null);
  const successTimer = useRef<ReturnType<typeof setTimeout> | undefined>(
    undefined,
  );

  useEffect(() => () => clearTimeout(successTimer.current), []);

  function moveToStep(next: ContactWizardStep): void {
    setDirection(stepDirection(CONTACT_WIZARD_STEPS, step, next));
    setStep(next);
  }

  function changeAnswer(field: ContactFieldKey, value: string): void {
    const next = sanitizeContactField(field, value);
    setAnswers((current) => ({ ...current, [field]: next }));
    setFieldErrors((current) => {
      if (!current[field]) return current;
      const rest = { ...current };
      delete rest[field];
      return rest;
    });
  }

  async function sendMessage(): Promise<void> {
    if (submitting) throw new Error("Already sending.");
    setSubmitting(true);
    try {
      const nextFieldErrors = validateContactFields(answers, t.fields);
      setFieldErrors(nextFieldErrors);
      const firstInvalid = FIELD_ORDER.find((key) => nextFieldErrors[key]);
      if (firstInvalid) {
        moveToStep(firstInvalid);
        throw new Error("Contact details are incomplete.");
      }

      const recaptchaToken = await getRecaptchaToken(RECAPTCHA_ACTIONS.contact);
      if (!recaptchaToken) throw new Error("Verification is unavailable.");
      await createContact({
        name: answers.name.trim(),
        email: answers.email.trim(),
        phone: answers.phone.trim(),
        message: answers.message.trim(),
        recaptchaToken,
        privacyConsent: true,
      });
      deliveredMessage.current = t.success;
    } catch (err: unknown) {
      setSubmitting(false);
      routeSubmitError(err, {
        setFieldErrors,
        setStep: moveToStep,
      });
      throw err;
    }
  }

  function revealSuccess(): void {
    clearTimeout(successTimer.current);
    successTimer.current = setTimeout(() => {
      setSuccessMessage(deliveredMessage.current ?? t.success);
      setAnswers({ name: "", email: "", phone: "", message: "" });
      setFieldErrors({});
      moveToStep("name");
      setSubmitting(false);
    }, 1100);
  }

  return (
    <section
      id="contact"
      className="relative flex min-h-svh scroll-mt-24 items-center overflow-hidden bg-invert-bg py-[clamp(3rem,6vh,5rem)] text-invert-fg"
      aria-labelledby="contact-section-heading"
    >
      <div className="relative mx-auto grid w-full max-w-[1200px] items-center gap-8 px-6 md:px-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,0.85fr)] lg:gap-6">
        <div className="relative z-10 min-w-0">
          <h2
            id="contact-section-heading"
            className="mb-6 max-w-xl font-sans text-[clamp(1.75rem,4vw,2.6rem)] font-semibold leading-[1.08] tracking-tight"
          >
            {t.heading}
          </h2>
          <FadeSwap
            className="max-w-xl"
            showSecondary={Boolean(successMessage)}
            primary={
              <ContactWizard
                step={step}
                direction={direction}
                onStepChange={moveToStep}
                values={answers}
                onChange={changeAnswer}
                fieldErrors={fieldErrors}
                submitting={submitting}
                onSubmit={sendMessage}
                onSendSuccess={revealSuccess}
              />
            }
            secondary={
              <Success
                message={successMessage}
                againLabel={t.another}
                onAgain={() => setSuccessMessage(null)}
              />
            }
          />
        </div>

        <div className="pointer-events-none relative hidden justify-center sm:flex lg:justify-end">
          <ContactSphere label={t.sphereLabel} />
        </div>
      </div>
    </section>
  );
}

function Success({
  message,
  againLabel,
  onAgain,
}: {
  message: string | null;
  againLabel: string;
  onAgain: () => void;
}): JSX.Element {
  return (
    <div className="border-t border-invert-fg/15 pt-6">
      <p className="text-base leading-relaxed text-invert-fg/85">{message}</p>
      <button
        type="button"
        className="mt-4 text-sm text-invert-fg/55 underline underline-offset-4 transition-colors duration-150 ease-out hover:text-invert-fg active:scale-[0.97]"
        onClick={onAgain}
      >
        {againLabel}
      </button>
    </div>
  );
}

function routeSubmitError(
  err: unknown,
  actions: {
    setFieldErrors: (value: Partial<Record<ContactFieldKey, string>>) => void;
    setStep: (step: ContactWizardStep) => void;
  },
): void {
  if (!(err instanceof ApiRequestError)) return;
  if (err.status !== 400 || !err.body.details) return;
  applyValidationDetails(err.body.details, actions);
}

function applyValidationDetails(
  details: Record<string, string[]>,
  actions: {
    setFieldErrors: (value: Partial<Record<ContactFieldKey, string>>) => void;
    setStep: (step: ContactWizardStep) => void;
  },
): void {
  const fromApi: Partial<Record<ContactFieldKey, string>> = {};
  for (const key of FIELD_ORDER) {
    const messages = details[key];
    if (messages?.[0]) fromApi[key] = messages[0];
  }
  const firstInvalid = FIELD_ORDER.find((key) => fromApi[key]);
  if (!firstInvalid) return;
  actions.setFieldErrors(fromApi);
  actions.setStep(firstInvalid);
}
