import { fieldMessagesByLocale } from "@/lib/validation/field-messages";

export const CONTACT_WIZARD_STEPS = [
  "name",
  "email",
  "phone",
  "message",
  "review",
] as const;

export type ContactWizardStep = (typeof CONTACT_WIZARD_STEPS)[number];
export type QuestionStep = Exclude<ContactWizardStep, "review">;

export const CONTACT_QUESTIONS: readonly QuestionStep[] = [
  "name",
  "email",
  "phone",
  "message",
];

export interface ContactAnswers {
  readonly name: string;
  readonly email: string;
  readonly phone: string;
  readonly message: string;
}

export const contactWizardCopy = {
  en: {
    promise: "I reply personally.",
    progress: "Contact progress",
    optional: "Optional",
    exampleLead: "For example,",
    phoneNote: "numbers only",
    nameQ: "What's your name?",
    nameExample: "Ana Gómez",
    emailQ: "Which email can I reach you at?",
    emailExample: "ana@studio.com",
    phoneQ: "What number should I call?",
    phoneExample: "3001234567",
    messageQ: "Tell me briefly how I can help",
    messageExample:
      "I'd like a site for my studio. My budget is between 700,000 and 1,500,000.",
    continue: "Continue",
    skip: "Skip",
    back: "Back",
    send: "Send message",
    sending: "Sending",
    sent: "Sent",
    retry: "Try again",
    submitting: "Sending…",
    reviewQ: "Should I send it like this?",
    reviewSub: "Correct anything that isn't right.",
    edit: "Edit",
    noMessage: "No message",
    name: "Name",
    email: "Email",
    phone: "Phone",
    message: "Message",
    fields: fieldMessagesByLocale.en,
  },
  es: {
    promise: "Te respondo personalmente.",
    progress: "Progreso del contacto",
    optional: "Opcional",
    exampleLead: "Por ejemplo,",
    phoneNote: "solo números",
    nameQ: "¿Cuál es tu nombre?",
    nameExample: "Ana Gómez",
    emailQ: "¿A qué correo te puedo contactar?",
    emailExample: "ana@estudio.com",
    phoneQ: "¿A cuál número te hablo?",
    phoneExample: "3001234567",
    messageQ: "Cuéntame brevemente cómo te puedo ayudar",
    messageExample:
      "Quiero un sitio para mi estudio. Mi presupuesto está entre 700.000 y 1.500.000.",
    continue: "Continuar",
    skip: "Omitir",
    back: "Atrás",
    send: "Enviar mensaje",
    sending: "Enviando",
    sent: "Enviado",
    retry: "Intentar de nuevo",
    submitting: "Enviando…",
    reviewQ: "¿Lo envío así?",
    reviewSub: "Si algo no está bien, corrígelo antes de enviarlo.",
    edit: "Editar",
    noMessage: "Sin mensaje",
    name: "Nombre",
    email: "Correo",
    phone: "Teléfono",
    message: "Mensaje",
    fields: fieldMessagesByLocale.es,
  },
} as const;

export type ContactWizardCopy =
  (typeof contactWizardCopy)[keyof typeof contactWizardCopy];
