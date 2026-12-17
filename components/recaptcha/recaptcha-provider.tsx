"use client";

import { useRef, type JSX, type ReactNode } from "react";
import { GoogleReCaptchaProvider } from "react-google-recaptcha-v3";
import { useInView } from "@/lib/dom/use-in-view";

const RECAPTCHA_LOAD_MARGIN = "1200px 0px";

export function RecaptchaProvider({
  children,
}: {
  children: ReactNode;
}): JSX.Element {
  const siteKey = process.env.NEXT_PUBLIC_RECAPTCHA_SITE_KEY;
  const rootRef = useRef<HTMLDivElement>(null);
  const shouldLoad = useInView(rootRef, RECAPTCHA_LOAD_MARGIN, true);

  if (!siteKey || !shouldLoad) {
    return <div ref={rootRef}>{children}</div>;
  }

  return (
    <div ref={rootRef}>
      <GoogleReCaptchaProvider
        reCaptchaKey={siteKey}
        scriptProps={{ appendTo: "head", async: true, defer: true }}
      >
        {children}
      </GoogleReCaptchaProvider>
    </div>
  );
}
