import type { ViewId } from "./views";

export type TransitionKind = "enter" | "return" | "suck" | "spiral" | "light";
type Handler = (target: ViewId, kind: TransitionKind) => void;

let handler: Handler | null = null;

export function setTransitionHandler(h: Handler | null) {
  handler = h;
}

export function startTransition(target: ViewId, kind: TransitionKind) {
  handler?.(target, kind);
}
