"use client";

import { useEffect, useRef, useState, type CSSProperties, type JSX } from "react";
import { motion, useReducedMotion } from "motion/react";
import "./fold-send.css";
import { PlaneGlyph, StatusGlyph, ease, type Stage } from "./fold-send-glyph";

export interface FoldSendProps {
  onSend?: () => void | Promise<void>;
  onSuccess?: () => void;
  onError?: (reason: unknown) => void;
  label?: string;
  pendingLabel?: string;
  successLabel?: string;
  retryLabel?: string;
  color?: string;
  background?: string;
  successColor?: string;
  errorColor?: string;
  width?: number;
  height?: number;
  radius?: number;
  foldDuration?: number;
  flightDuration?: number;
  resetDelay?: number;
  disabled?: boolean;
  className?: string;
}


export function FoldSend({
  onSend,
  onSuccess,
  onError,
  label = "Send message",
  pendingLabel = "Sending",
  successLabel = "Sent",
  retryLabel = "Try again",
  background = "#242426",
  color = "#fafafa",
  successColor = "#8cd8b6",
  errorColor = "#f29b91",
  width = 166,
  height = 50,
  radius = 15,
  foldDuration = 480,
  flightDuration = 570,
  resetDelay = 1700,
  disabled = false,
  className = "",
}: FoldSendProps): JSX.Element {
  const reduce = useReducedMotion();
  const [stage, setStage] = useState<Stage>("ready");
  const lock = useRef(false);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const version = useRef(0);

  useEffect(
    () => () => {
      version.current += 1;
      clearTimeout(timer.current);
    },
    [],
  );

  const pending = stage === "fold" || stage === "wait" || stage === "fly";
  const done = stage === "done";
  const failed = stage === "error";
  const flying = stage === "fly";
  const text = done ? successLabel : failed ? retryLabel : pending ? pendingLabel : label;
  const fold = reduce ? 0 : Math.max(0, foldDuration);
  const flight = reduce ? 0 : Math.max(0, flightDuration);

  function send(): void {
    if (disabled || lock.current) return;
    lock.current = true;
    const token = ++version.current;
    const active = (): boolean => token === version.current;
    const later = (ms: number, fn: () => void): void => {
      timer.current = setTimeout(() => {
        if (active()) fn();
      }, ms);
    };
    const finish = (): void => {
      setStage("done");
      later(Math.max(0, resetDelay), () => {
        setStage("ready");
        lock.current = false;
      });
      onSuccess?.();
    };

    let folded = false;
    let result: "pending" | "sent" | "failed" = "pending";
    let error: unknown;
    const settle = (): void => {
      if (!active() || !folded) return;
      if (result === "pending") {
        setStage("wait");
        return;
      }
      if (result === "failed") {
        lock.current = false;
        setStage("error");
        onError?.(error);
        return;
      }
      if (!flight) {
        finish();
        return;
      }
      setStage("fly");
      later(flight, finish);
    };

    setStage("fold");
    later(fold, () => {
      folded = true;
      settle();
    });
    Promise.resolve()
      .then(() => {
        if (active()) return onSend?.();
      })
      .then(
        () => {
          result = "sent";
          settle();
        },
        (reason: unknown) => {
          error = reason;
          result = "failed";
          settle();
        },
      );
  }

  const glyph = Math.round(height * 0.46);
  const weight = reduce ? 0 : Math.min(fold / 1000, 0.32);
  const collapseDelay = pending ? weight * 0.22 : 0;
  const waiting = stage === "wait" && !reduce;
  const travel = Math.min(width * 0.78, height * 2.35);

  return (
    <motion.button
      type="button"
      className={`fold-send${className ? ` ${className}` : ""}`}
      data-state={stage}
      disabled={disabled}
      aria-label={failed ? `Send failed. ${retryLabel}` : text}
      aria-disabled={disabled || pending || done}
      aria-busy={pending}
      onClick={send}
      style={buttonStyle({
        color,
        width,
        height,
        radius,
        disabled,
        pending,
        done,
      })}
      initial={false}
      whileTap={
        disabled || pending || done || reduce ? undefined : { scale: 0.965 }
      }
      transition={{ scale: { type: "spring", stiffness: 520, damping: 27 } }}
    >
      <motion.span
        aria-hidden="true"
        className="fold-send__surface"
        style={{ background }}
        initial={false}
        animate={{
          width: pending
            ? height + 12
            : done
              ? Math.min(width, height + 37 + successLabel.length * height * 0.145)
              : width,
          borderRadius: pending
            ? Math.min(height / 2, radius + 4)
            : Math.min(height / 2, radius),
        }}
        transition={{ duration: weight, ease, delay: collapseDelay }}
      />
      <span className="fold-send__row" aria-hidden="true">
        <span className="fold-send__tile" style={{ width: glyph, height: glyph }}>
          {failed || done ? (
            <StatusGlyph
              failed={failed}
              errorColor={errorColor}
              successColor={successColor}
              reduce={Boolean(reduce)}
              weight={weight}
            />
          ) : (
            <PlaneGlyph
              flying={flying}
              waiting={waiting}
              reduce={Boolean(reduce)}
              flight={flight}
              fold={fold}
              stage={stage}
              pending={pending}
              travel={travel}
              height={height}
            />
          )}
        </span>
        <motion.span
          className="fold-send__label"
          initial={false}
          animate={{
            width: pending ? 0 : "auto",
            opacity: pending ? 0 : 1,
            x: pending ? -6 : 0,
            filter: pending && !reduce ? "blur(3px)" : "blur(0px)",
          }}
          transition={{
            duration: weight,
            ease,
            width: { duration: weight, ease, delay: collapseDelay },
            opacity: {
              duration: weight * (pending ? 0.22 : 0.58),
              delay: pending ? 0 : weight * 0.35,
            },
          }}
        >
          <motion.span
            className="fold-send__text"
            style={{ width: "max-content", maxWidth: Math.max(0, width - glyph - 24) }}
            key={done || failed ? text : label}
            initial={reduce || pending ? false : { opacity: 0, y: 5 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: weight * 0.8, ease }}
          >
            {done || failed ? text : label}
          </motion.span>
        </motion.span>
      </span>
      <span className="fold-send__sr" role="status">
        {pending ? pendingLabel : done ? successLabel : failed ? "Send failed" : ""}
      </span>
    </motion.button>
  );
}

function buttonStyle({
  color,
  width,
  height,
  radius,
  disabled,
  pending,
  done,
}: {
  color: string;
  width: number;
  height: number;
  radius: number;
  disabled: boolean;
  pending: boolean;
  done: boolean;
}): CSSProperties {
  return {
    color,
    width,
    height,
    borderRadius: Math.min(height / 2, radius),
    fontSize: Math.min(18, Math.max(13, height * 0.295)),
    cursor: cursorFor(disabled, pending, done),
    opacity: disabled ? 0.5 : 1,
  };
}

function cursorFor(disabled: boolean, pending: boolean, done: boolean): CSSProperties["cursor"] {
  if (disabled) return "not-allowed";
  if (pending) return "progress";
  if (done) return "default";
  return "pointer";
}
