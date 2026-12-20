"use client";

import { useRef, type JSX, type ReactNode } from "react";
import { useStepStack } from "@/components/ui/use-step-stack";

export interface StepStackItem {
  id: string;
  label: string;
  content: ReactNode;
}

interface StepStackProps {
  id: string;
  labelledBy: string;
  header: ReactNode;
  steps: readonly StepStackItem[];
  footer?: ReactNode;
  length?: number;
}

export function StepStack({
  id,
  labelledBy,
  header,
  steps,
  footer,
  length = 4.2,
}: StepStackProps): JSX.Element {
  const sectionRef = useRef<HTMLElement>(null);
  const deckRef = useRef<HTMLDivElement>(null);
  useStepStack(sectionRef, deckRef, steps.length);

  return (
    <section
      ref={sectionRef}
      id={id}
      className="relative scroll-mt-24"
      style={{ height: `calc(${length} * 100svh)` }}
      aria-labelledby={labelledBy}
    >
      <div className="sticky top-0 flex h-svh flex-col overflow-hidden">
        <div className="mx-auto w-full max-w-[1200px] px-6 pt-24 md:px-8 md:pt-28">
          {header}
        </div>

        <div ref={deckRef} className="relative min-h-0 flex-1 overflow-hidden">
          <ol className="absolute inset-0" aria-hidden="true">
            {steps.map((step) => (
              <li
                key={step.id}
                data-step
                className="absolute top-1/2 left-1/2 origin-top will-change-transform"
                style={{ visibility: "hidden" }}
              >
                {step.content}
              </li>
            ))}
          </ol>
        </div>

        {footer ? (
          <div
            data-step-footer
            data-ready="false"
            inert
            className="relative z-10 mx-auto flex min-h-[7.5rem] w-full max-w-[1200px] translate-y-2 px-6 pb-8 opacity-0 transition-[opacity,transform] duration-200 ease-out data-[ready=true]:translate-y-0 data-[ready=true]:opacity-100 md:px-8"
          >
            {footer}
          </div>
        ) : null}

        <ol className="sr-only">
          {steps.map((step) => (
            <li key={step.id}>{step.label}</li>
          ))}
        </ol>
      </div>
    </section>
  );
}
