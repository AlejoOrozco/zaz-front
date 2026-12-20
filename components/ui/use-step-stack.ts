"use client";

import { useLayoutEffect, type RefObject } from "react";
import { prefersReducedMotion } from "@/components/motion/prefers-reduced-motion";

const FIRST = 0;
const LAST = 0.86;
const STIFFNESS = 140;
const DAMPING = 22;
const PEEK_PX = 22;
const SETTLE = 0.001;
const STACKED_BEHIND = 3;

interface Spring {
  x: number;
  v: number;
}

interface CardSize {
  w: number;
  h: number;
}

interface StackState {
  section: HTMLElement;
  deck: HTMLElement;
  cards: HTMLElement[];
  springs: Spring[];
  size: CardSize;
  frame: number;
  running: boolean;
  visible: boolean;
  last: number;
}

function clamp(value: number, min = 0, max = 1): number {
  return Math.min(max, Math.max(min, value));
}

function cardSize(deckWidth: number, deckHeight: number): CardSize {
  const room = STACKED_BEHIND * PEEK_PX + 28;
  const maxH = Math.max(196, deckHeight - room);
  const narrow = deckWidth < 640;
  const w = narrow
    ? Math.min(deckWidth - 40, 340)
    : Math.min(420, deckWidth - 64);
  return { w, h: Math.min(narrow ? 268 : 260, maxH) };
}

function sectionProgress(section: HTMLElement, panelHeight: number): number {
  const rect = section.getBoundingClientRect();
  const travel = Math.max(1, rect.height - panelHeight);
  const start = panelHeight * 0.55;
  return clamp((start - rect.top) / travel);
}

function cardGoal(progress: number, index: number, count: number): number {
  const gap = count > 1 ? (LAST - FIRST) / count : LAST - FIRST;
  const rise = Math.min(0.12, gap * 0.72);
  return clamp((progress - FIRST - index * gap) / rise);
}

function advanceSpring(spring: Spring, goal: number, dt: number): void {
  const steps = Math.max(1, Math.ceil(dt / 0.008));
  const h = dt / steps;
  for (let i = 0; i < steps; i += 1) {
    spring.v += (STIFFNESS * (goal - spring.x) - DAMPING * spring.v) * h;
    spring.x += spring.v * h;
  }
}

function layoutCards(cards: HTMLElement[], size: CardSize): void {
  for (const card of cards) {
    card.style.width = `${size.w}px`;
    card.style.height = `${size.h}px`;
    card.style.marginLeft = `${-size.w / 2}px`;
    card.style.marginTop = `${-size.h / 2}px`;
  }
}

function cardsBehind(springs: readonly Spring[], index: number): number {
  let back = 0;
  for (let next = index + 1; next < springs.length; next += 1) {
    const upcoming = springs[next];
    if (upcoming) back += clamp(upcoming.x);
  }
  return back;
}

function paintCard(
  card: HTMLElement,
  index: number,
  springs: readonly Spring[],
  size: CardSize,
  deckHeight: number,
): void {
  const spring = springs[index];
  if (!spring) return;

  const x = clamp(spring.x, -0.05, 1.08);
  if (x <= 0.001) {
    card.style.visibility = "hidden";
    card.style.opacity = "0";
    return;
  }

  const back = cardsBehind(springs, index);
  const enter = deckHeight / 2 + size.h / 2 + 20;
  const y = (1 - x) * enter - back * PEEK_PX;
  const scale = 1 - back * 0.035;
  const tilt = (index % 2 === 0 ? -1 : 1) * 3.5 * (1 - clamp(x)) ** 1.4;

  card.style.visibility = "visible";
  card.style.opacity = String(clamp(x * 1.45));
  card.style.zIndex = String(index + 1);
  card.style.transform = `translate3d(0, ${y.toFixed(1)}px, 0) rotate(${tilt.toFixed(2)}deg) scale(${scale.toFixed(4)})`;
}

function springsSettled(
  springs: readonly Spring[],
  goals: readonly number[],
): boolean {
  return springs.every((spring, index) => {
    const goal = goals[index] ?? 0;
    return Math.abs(spring.x - goal) < SETTLE && Math.abs(spring.v) < SETTLE;
  });
}

function paintFooter(section: HTMLElement, springs: readonly Spring[]): void {
  const footer = section.querySelector<HTMLElement>("[data-step-footer]");
  if (!footer) return;

  const last = springs[springs.length - 1];
  const ready = Boolean(last && last.x >= 0.98);
  footer.dataset.ready = ready ? "true" : "false";
  footer.toggleAttribute("inert", !ready);
}

function panelHeight(section: HTMLElement): number {
  const panel = section.firstElementChild;
  if (panel instanceof HTMLElement) return panel.clientHeight;
  return window.innerHeight;
}

function paintStack(state: StackState, now: number): boolean {
  const dt = Math.min(0.05, (now - state.last) / 1000);
  state.last = now;
  const progress = sectionProgress(state.section, panelHeight(state.section));
  const goals = state.cards.map((_, index) =>
    cardGoal(progress, index, state.cards.length),
  );

  state.springs.forEach((spring, index) => {
    advanceSpring(spring, goals[index] ?? 0, dt);
  });
  state.cards.forEach((card, index) => {
    paintCard(card, index, state.springs, state.size, state.deck.clientHeight);
  });
  paintFooter(state.section, state.springs);

  return state.visible && !springsSettled(state.springs, goals);
}

function startLoop(state: StackState): void {
  const tick = (now: number): void => {
    if (paintStack(state, now)) {
      state.frame = requestAnimationFrame(tick);
      return;
    }
    state.running = false;
  };

  if (state.running || !state.visible) return;
  state.running = true;
  state.last = performance.now();
  state.frame = requestAnimationFrame(tick);
}

function layoutStack(state: StackState): void {
  state.size = cardSize(state.deck.clientWidth, state.deck.clientHeight);
  layoutCards(state.cards, state.size);
  startLoop(state);
}

function startStepStack(section: HTMLElement, deck: HTMLElement): () => void {
  const cards = [...deck.querySelectorAll<HTMLElement>("[data-step]")];
  const state: StackState = {
    section,
    deck,
    cards,
    springs: cards.map(() => ({ x: 0, v: 0 })),
    size: cardSize(deck.clientWidth, deck.clientHeight),
    frame: 0,
    running: false,
    visible: true,
    last: performance.now(),
  };

  const observer = new IntersectionObserver(
    ([entry]) => {
      state.visible = entry?.isIntersecting ?? false;
      if (state.visible) startLoop(state);
    },
    { rootMargin: "120px" },
  );
  const resize = new ResizeObserver(() => layoutStack(state));
  const wake = (): void => startLoop(state);

  layoutStack(state);
  observer.observe(section);
  resize.observe(deck);
  window.addEventListener("scroll", wake, { passive: true });

  return () => {
    cancelAnimationFrame(state.frame);
    observer.disconnect();
    resize.disconnect();
    window.removeEventListener("scroll", wake);
  };
}

export function useStepStack(
  sectionRef: RefObject<HTMLElement | null>,
  deckRef: RefObject<HTMLElement | null>,
  count: number,
): void {
  useLayoutEffect(() => {
    const section = sectionRef.current;
    const deck = deckRef.current;
    if (!section || !deck || prefersReducedMotion()) return;
    if (deck.querySelector("[data-step]") === null) return;
    return startStepStack(section, deck);
  }, [count, deckRef, sectionRef]);
}
