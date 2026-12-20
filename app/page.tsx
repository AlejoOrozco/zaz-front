import type { JSX } from "react";
import { HomeJsonLd } from "@/components/seo/json-ld";
import { ZazMark } from "@/components/brand/zaz-mark";
import { Header } from "@/components/shell/header";
import { Footer } from "@/components/shell/footer";
import { PageBackground } from "@/components/shell/page-background";
import { PageScrollBlur } from "@/components/shell/page-scroll-blur";
import { Hero } from "@/components/sections/hero";
import { WhoFor } from "@/components/sections/who-for";
import { WhyZaz } from "@/components/sections/why-zaz";
import { WhatWeBuild } from "@/components/sections/what-we-build";
import { WhyTrust } from "@/components/sections/why-trust";
import { BudgetFit } from "@/components/sections/budget-fit";
import { WhatIOffer } from "@/components/sections/what-i-offer";
import { Founder } from "@/components/sections/founder";
import { RecaptchaProvider } from "@/components/recaptcha/recaptcha-provider";
import { Contact } from "@/components/sections/contact";
import { Booking } from "@/components/sections/booking";
import { Faq } from "@/components/sections/faq";
import styles from "./intro.module.css";

export default function Home(): JSX.Element {
  return (
    <>
      <HomeJsonLd />
      <PageBackground />
      <div className={styles.intro} aria-hidden="true">
        <ZazMark />
      </div>
      <div className={styles.content}>
        <PageScrollBlur />
        <Header />
        <main className="relative z-0">
          <Hero />
          <WhoFor />
          <WhyZaz />
          <WhatWeBuild />
          <WhyTrust />
          <BudgetFit />
          <WhatIOffer />
          <Founder />
          <Faq />
          <RecaptchaProvider>
            <Booking />
            <Contact />
          </RecaptchaProvider>
        </main>
        <Footer />
      </div>
    </>
  );
}
