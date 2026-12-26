const FOCUSABLE_SELECTOR = [
  "a[href]",
  "button:not([disabled])",
  "textarea:not([disabled])",
  "input:not([disabled]):not([type='hidden'])",
  "select:not([disabled])",
  "[tabindex]:not([tabindex='-1'])",
].join(",");

/**
 * Returns tabbable descendants that are visible and not inert or hidden.
 */
export function getFocusableElements(container: HTMLElement): HTMLElement[] {
  return Array.from(container.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR)).filter(
    (element) => {
      if (element.hasAttribute("disabled") || element.getAttribute("aria-hidden") === "true") {
        return false;
      }
      if (element.closest("[hidden], [inert]")) {
        return false;
      }
      const style = window.getComputedStyle(element);
      return style.display !== "none" && style.visibility !== "hidden";
    },
  );
}

/**
 * Focuses an element, adding `tabindex="-1"` when the node is not natively focusable.
 */
export function focusElement(element: HTMLElement | null | undefined): void {
  if (!element) {
    return;
  }
  if (!element.hasAttribute("tabindex") && element.tabIndex < 0) {
    const tag = element.tagName.toLowerCase();
    const naturallyFocusable = ["a", "button", "input", "select", "textarea"].includes(tag);
    if (!naturallyFocusable) {
      element.setAttribute("tabindex", "-1");
    }
  }
  element.focus();
}

/**
 * Scrolls an element into view when the environment supports it.
 * jsdom does not implement `scrollIntoView`, so this is guarded.
 */
export function safeScrollIntoView(
  element: HTMLElement,
  options?: ScrollIntoViewOptions,
): void {
  if (typeof element.scrollIntoView === "function") {
    element.scrollIntoView(options);
  }
}

/**
 * Moves keyboard focus to the element identified by a hash fragment.
 */
export function moveFocusToHashTarget(hash: string): boolean {
  const id = hash.startsWith("#") ? hash.slice(1) : hash;
  if (!id) {
    return false;
  }
  const target = document.getElementById(id);
  if (!target) {
    return false;
  }
  if (!target.hasAttribute("tabindex")) {
    target.setAttribute("tabindex", "-1");
  }
  target.focus();
  safeScrollIntoView(target, { block: "start" });
  return true;
}

/**
 * Marks every sibling of `keep` under `document.body` as inert.
 * Used by modal dialogs so assistive technology cannot reach background content.
 */
export function setBackgroundInert(keep: HTMLElement | null): () => void {
  const changed: HTMLElement[] = [];
  for (const child of Array.from(document.body.children)) {
    if (!(child instanceof HTMLElement) || child === keep || child.contains(keep)) {
      continue;
    }
    if (!child.hasAttribute("inert")) {
      child.setAttribute("inert", "");
      changed.push(child);
    }
  }
  return () => {
    for (const element of changed) {
      element.removeAttribute("inert");
    }
  };
}
