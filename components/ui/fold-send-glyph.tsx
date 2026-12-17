"use client";

import type { JSX } from "react";
import { motion } from "motion/react";

export type Stage = "ready" | "fold" | "wait" | "fly" | "done" | "error";

export const ease: [number, number, number, number] = [0.22, 1, 0.36, 1];

const folds = [
  [
    "M4 12 Q2 11 4 10.4 L26 3.8 Q29 3 28 6 L21 28 Q20.4 30 19.3 28 L14 18 Q13.8 17.5 13.2 17.2 Z",
    "M4 11 Q2 10 4 10 L28 9 Q30 9 28 11 L9 23 Q7 24 8 22 L12 16 Q12.5 15 11 14.5 Z",
    "M4 9 Q2 7 5 7.4 L29 11 Q31 11.4 29 13 L9 27 Q7 28 8 26 L11 16 Q11.2 15.4 10.5 15 Z",
  ],
  ["M14 18 L27.5 4.5", "M12 15 L28 10", "M11 15.5 L29 12"],
  ["M14 18 L14 18 L14 18", "M12 15 L9 22 L15 18", "M11 15.5 L16 22 L17 14.5"],
];

export function StatusGlyph({
  failed,
  errorColor,
  successColor,
  reduce,
  weight,
}: {
  failed: boolean;
  errorColor: string;
  successColor: string;
  reduce: boolean;
  weight: number;
}): JSX.Element {
  return (
    <motion.svg
      key="status"
      className="fold-send__paper"
      viewBox="0 0 32 32"
      fill="none"
      stroke={failed ? errorColor : successColor}
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="2.6"
      initial={reduce ? false : { scale: 0.65, rotate: failed ? -120 : -10, opacity: 0 }}
      animate={{ scale: 1, rotate: 0, opacity: 1 }}
      transition={{ duration: weight, ease }}
    >
      {failed ? (
        <path d="M5 11 A12 12 0 1 1 5 21 M5 4 V12 H13" />
      ) : (
        <motion.path
          d="M5.5 16 L12.5 23 L26.5 9"
          initial={reduce ? false : { pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: weight, ease }}
        />
      )}
    </motion.svg>
  );
}

export function PlaneGlyph({
  flying,
  waiting,
  reduce,
  flight,
  fold,
  stage,
  pending,
  travel,
  height,
}: {
  flying: boolean;
  waiting: boolean;
  reduce: boolean;
  flight: number;
  fold: number;
  stage: Stage;
  pending: boolean;
  travel: number;
  height: number;
}): JSX.Element {
  return (
    <>
      {flying && !reduce ? <FlightTrail flight={flight} /> : null}
      <motion.span
        key="plane"
        className="fold-send__plane"
        initial={reduce ? false : { scale: 0.86, opacity: 0 }}
        animate={
          flying && !reduce
            ? {
                x: [0, -6, travel * 0.15, travel * 0.57, travel],
                y: [0, 2, -height * 0.1, -height * 0.76, -height * 2.2],
                rotate: [0, 6, -6, -23, -43],
                rotateX: [0, 23, 4, -24, -55],
                scale: [1, 0.94, 1.1, 0.94, 0.55],
                opacity: [1, 1, 1, 0.92, 0],
              }
            : waiting
              ? { y: [0, -2, 0], rotate: [0, -4, 0] }
              : { scale: 1, opacity: 1, x: 0, y: 0, rotate: 0, rotateX: 0 }
        }
        transition={
          flying
            ? { duration: flight / 1000, times: [0, 0.18, 0.46, 0.74, 1], ease: "easeIn" }
            : waiting
              ? { duration: 1.15, ease: "easeInOut", repeat: Infinity }
              : { duration: reduce ? 0 : 0.18 }
        }
      >
        <motion.svg
          className="fold-send__paper"
          viewBox="0 0 32 32"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.15"
          strokeLinecap="round"
          strokeLinejoin="round"
          initial={false}
          animate={
            stage === "fold" && !reduce
              ? {
                  scale: [1, 0.86, 1],
                  rotate: [0, -16, 0],
                  rotateX: [0, 58, -10, 0],
                  rotateY: [0, 20, 0],
                }
              : { scale: 1, rotate: 0, rotateX: 0, rotateY: 0 }
          }
          transition={{ duration: fold / 1000, ease: "easeInOut" }}
        >
          {folds.map(([start, mid, end], index) => (
            <motion.path
              key={start}
              initial={false}
              fill="currentColor"
              fillOpacity={index === 2 ? 0.29 : 0}
              strokeWidth={index === 2 ? 1.45 : 2.15}
              animate={{
                d: stage === "fold" && !reduce ? [start, mid, end] : pending ? end : start,
                opacity: index === 2 ? (pending ? 0.85 : 0) : 1,
              }}
              transition={{
                duration: stage === "fold" ? fold / 1000 : 0,
                ease: "easeInOut",
              }}
            />
          ))}
        </motion.svg>
      </motion.span>
    </>
  );
}

function FlightTrail({ flight }: { flight: number }): JSX.Element {
  return (
    <svg
      aria-hidden="true"
      className="fold-send__trail"
      viewBox="0 0 32 32"
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
    >
      {[0, 1].map((index) => (
        <motion.path
          key={index}
          d={index ? "M2 23 Q45 22 103 -42" : "M-6 17 Q55 14 148 -114"}
          initial={{ pathLength: 0, pathOffset: 0, opacity: 0 }}
          animate={{
            pathLength: [0, 0.16, 0.28, 0],
            pathOffset: [0, 0, 0.24, 0.98],
            opacity: [0, 0.5, 0.36, 0],
          }}
          transition={{
            duration: flight / 1000,
            times: [0, 0.4, 0.7, 1],
            ease: "easeIn",
          }}
          strokeWidth={index ? 1.5 : 2}
        />
      ))}
    </svg>
  );
}
