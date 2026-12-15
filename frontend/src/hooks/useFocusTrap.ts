import { useEffect, type RefObject } from "react";

const FOCUSABLE_SELECTOR = [
  "a[href]",
  "button:not([disabled])",
  "input:not([disabled]):not([type='hidden'])",
  "select:not([disabled])",
  "textarea:not([disabled])",
  "[tabindex]:not([tabindex='-1'])",
].join(", ");

const activeTraps: HTMLElement[] = [];

function getFocusableElements(container: HTMLElement): HTMLElement[] {
  return Array.from(
    container.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR),
  ).filter((el) => el.offsetParent !== null || el.getClientRects().length > 0);
}

function focusInitialElement(container: HTMLElement): void {
  const autoFocusEl = container.querySelector("[data-autofocus], [autofocus]");
  const target = autoFocusEl || getFocusableElements(container)[0] || container;
  if (target instanceof HTMLElement) {
    target.focus();
  }
}

export function useFocusTrap(
  containerRef: RefObject<HTMLElement | null>,
  isActive: boolean,
): void {
  useEffect(() => {
    const container = containerRef.current;
    if (!isActive || !container) return;

    const previouslyFocused = document.activeElement;
    activeTraps.push(container);
    focusInitialElement(container);

    const handleKeyDown = (e: KeyboardEvent): void => {
      const isTopmostModal = activeTraps[activeTraps.length - 1] === container;
      if (e.key !== "Tab" || !isTopmostModal) return;

      const items = getFocusableElements(container);
      if (items.length === 0) {
        e.preventDefault();
        container.focus();
        return;
      }

      const first = items[0];
      const last = items[items.length - 1];
      const isOutside = !container.contains(document.activeElement);

      if (e.shiftKey && (document.activeElement === first || isOutside)) {
        e.preventDefault();
        last.focus();
      } else if (
        !e.shiftKey &&
        (document.activeElement === last || isOutside)
      ) {
        e.preventDefault();
        first.focus();
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      const idx = activeTraps.lastIndexOf(container);
      if (idx !== -1) activeTraps.splice(idx, 1);
      if (previouslyFocused instanceof HTMLElement) {
        previouslyFocused.focus();
      }
    };
  }, [containerRef, isActive]);
}
