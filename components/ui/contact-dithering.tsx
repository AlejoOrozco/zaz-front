"use client";

import type { JSX } from "react";
import { Dithering } from "@paper-design/shaders-react";

interface ContactDitheringProps {
  colorBack: string;
  colorFront: string;
  speed: number;
}

export function ContactDithering({
  colorBack,
  colorFront,
  speed,
}: ContactDitheringProps): JSX.Element {
  return (
    <Dithering
      shape="sphere"
      type="random"
      colorBack={colorBack}
      colorFront={colorFront}
      size={2}
      speed={speed}
      scale={1}
      style={{
        width: "100%",
        height: "100%",
        position: "absolute",
        inset: 0,
      }}
    />
  );
}
