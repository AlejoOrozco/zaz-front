"use client";

import { useEffect, useRef, useState, type JSX } from "react";
import { ApiRequestError, createContact } from "@/lib/api/client";
import { useRecaptchaToken } from "@/components/recaptcha/use-recaptcha-token";
import { FadeSwap } from "@/components/motion/fade-swap";
import { ContactSphere } from "@/components/ui/contact-sphere";
import { useSite } from "@/components/shell/site-provider";
import { RECAPTCHA_ACTIONS } from "@/lib/recaptcha/config";
import {
  digitsOnly,
  validateContactFields,
  type ContactFieldKey,
} from "@/lib/validation/fields";
import { fieldMessagesByLocale } from "@/lib/validation/field-messages";
import {
  ContactWizard,
  type ContactAnswers,
  type ContactWizardStep,
} from "@/components/sections/contact-wizard";

const copy = {
  en: {
    success: "Thanks, your message was received. We'll get back to you soon.",
    privacyRequired: "Accept the personal data policy to continue.",
    another: "Send another message",
    sphereLabel: "contact.",
    fields: fieldMessagesByLocale.en,
  },
  es: {
    success: "Gracias, recibimos tu mensaje. Te responderemos pronto.",
    privacyRequired:
      "Acepta la política de tratamiento de datos personales para continuar.",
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
  const [answers, setAnswers] = useState<ContactAnswers>({
    name: "",
    email: "",
    phone: "",
    message: "",
  });
  const [privacyAccepted, setPrivacyAccepted] = useState(false);
  const [privacyError, setPrivacyError] = useState<string | null>(null);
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

  function changeAnswer(field: ContactFieldKey, value: string): void {
    const next = field === "phone" ? digitsOnly(value) : value;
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
      const nextPrivacyError = privacyAccepted ? null : t.privacyRequired;
      setFieldErrors(nextFieldErrors);
      setPrivacyError(nextPrivacyError);
      const firstInvalid = FIELD_ORDER.find((key) => nextFieldErrors[key]);
      if (firstInvalid) {
        setStep(firstInvalid);
        throw new Error("Contact details are incomplete.");
      }
      if (nextPrivacyError) throw new Error("Privacy consent is required.");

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
      routeSubmitError(err, t, {
        setFieldErrors,
        setPrivacyError,
        setStep,
      });
      throw err;
    }
  }

  function revealSuccess(): void {
    clearTimeout(successTimer.current);
    successTimer.current = setTimeout(() => {
      setSuccessMessage(deliveredMessage.current ?? t.success);
      setAnswers({ name: "", email: "", phone: "", message: "" });
      setPrivacyAccepted(false);
      setPrivacyError(null);
      setFieldErrors({});
      setStep("name");
      setSubmitting(false);
    }, 1100);
  }

  return (
    <section
      id="contact"
      className="relative flex min-h-svh scroll-mt-24 items-center overflow-hidden bg-invert-bg py-[clamp(3rem,6vh,5rem)] text-invert-fg"
      aria-labelledby="contact-heading"
    >
      <div className="relative mx-auto grid w-full max-w-[1200px] items-center gap-8 px-6 md:px-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,0.85fr)] lg:gap-6">
        <div className="relative z-10 min-w-0">
          <FadeSwap
            className="max-w-xl"
            showSecondary={Boolean(successMessage)}
            primary={
              <ContactWizard
                step={step}
                onStepChange={setStep}
                values={answers}
                onChange={changeAnswer}
                fieldErrors={fieldErrors}
                privacyAccepted={privacyAccepted}
                privacyError={privacyError}
                onPrivacyChange={(value) => {
                  setPrivacyAccepted(value);
                  if (value) setPrivacyError(null);
                }}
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
  t: (typeof copy)["en"] | (typeof copy)["es"],
  actions: {
    setFieldErrors: (value: Partial<Record<ContactFieldKey, string>>) => void;
    setPrivacyError: (value: string | null) => void;
    setStep: (step: ContactWizardStep) => void;
  },
): void {
  if (!(err instanceof ApiRequestError)) return;
  if (err.status !== 400 || !err.body.details) return;
  applyValidationDetails(err.body.details, t, actions);
}

function applyValidationDetails(
  details: Record<string, string[]>,
  t: (typeof copy)["en"] | (typeof copy)["es"],
  actions: {
    setFieldErrors: (value: Partial<Record<ContactFieldKey, string>>) => void;
    setPrivacyError: (value: string | null) => void;
    setStep: (step: ContactWizardStep) => void;
  },
): void {
  const fromApi: Partial<Record<ContactFieldKey, string>> = {};
  for (const key of FIELD_ORDER) {
    const messages = details[key];
    if (messages?.[0]) fromApi[key] = messages[0];
  }
  const firstInvalid = FIELD_ORDER.find((key) => fromApi[key]);
  if (firstInvalid) {
    actions.setFieldErrors(fromApi);
    actions.setStep(firstInvalid);
    return;
  }
  if (details.privacyConsent) {
    actions.setPrivacyError(t.privacyRequired);
    actions.setStep("review");
  }
}
