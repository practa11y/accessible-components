import {
  useCallback,
  useLayoutEffect,
  useRef,
  type FocusEvent,
  type HTMLAttributes,
  type KeyboardEvent,
  type RefAttributes,
  type RefObject,
} from "react";
import { isRtlElement } from "../utils/slider";

export type ToolbarOrientation = "horizontal" | "vertical";

export interface UseToolbarOptions {
  orientation?: ToolbarOrientation;
}

export interface UseToolbarResult {
  orientation: ToolbarOrientation;
  toolbarRef: RefObject<HTMLDivElement | null>;
  toolbarProps: HTMLAttributes<HTMLDivElement> &
    RefAttributes<HTMLDivElement> & {
      role: "toolbar";
      "aria-orientation": ToolbarOrientation;
    };
}

const TOOLBAR_ITEM_SELECTOR = [
  "[data-p11y-toolbar-item]",
  "button[aria-haspopup='menu']",
].join(",");

function isNativeDisabled(element: HTMLElement): boolean {
  return element.hasAttribute("disabled") || element.getAttribute("aria-hidden") === "true";
}

/**
 * Collects toolbar items in DOM order. Native `disabled` items are skipped.
 * Items with `aria-disabled="true"` stay in the list so they remain focusable.
 */
export function getToolbarItems(toolbar: HTMLElement): HTMLElement[] {
  return Array.from(toolbar.querySelectorAll<HTMLElement>(TOOLBAR_ITEM_SELECTOR)).filter(
    (element) => {
      if (element.closest("[role='menu']")) {
        return false;
      }
      if (isNativeDisabled(element)) {
        return false;
      }
      if (element.closest("[hidden], [inert]")) {
        return false;
      }
      return true;
    },
  );
}

function applyRovingTabIndex(toolbar: HTMLElement, preferred?: HTMLElement | null): void {
  const items = getToolbarItems(toolbar);
  if (items.length === 0) {
    return;
  }
  const active =
    (preferred && items.includes(preferred) ? preferred : null) ??
    items.find((item) => item.tabIndex === 0) ??
    items[0];
  for (const item of items) {
    item.tabIndex = item === active ? 0 : -1;
  }
}

/**
 * Headless toolbar with a single tab stop and APG arrow-key movement.
 *
 * Pitfall: keep `aria-disabled` items focusable so keyboard users can
 * discover them. Skip only native `disabled` items. When a menu inside the
 * toolbar is open, leave arrow keys to the menu.
 *
 * @see https://www.w3.org/WAI/ARIA/apg/patterns/toolbar/
 */
export function useToolbar({
  orientation = "horizontal",
}: UseToolbarOptions = {}): UseToolbarResult {
  const toolbarRef = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const toolbar = toolbarRef.current;
    if (!toolbar) {
      return;
    }
    applyRovingTabIndex(toolbar);

    const observer = new MutationObserver(() => {
      applyRovingTabIndex(toolbar, document.activeElement as HTMLElement | null);
    });
    observer.observe(toolbar, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ["disabled", "aria-disabled", "hidden"],
    });
    return () => observer.disconnect();
  });

  const moveFocus = useCallback((toolbar: HTMLElement, next: HTMLElement | undefined) => {
    if (!next) {
      return;
    }
    applyRovingTabIndex(toolbar, next);
    next.focus();
    if (next.getAttribute("role") === "radio" && next.getAttribute("aria-disabled") !== "true") {
      next.click();
    }
  }, []);

  const onKeyDown = useCallback(
    (event: KeyboardEvent<HTMLDivElement>) => {
      const toolbar = event.currentTarget;
      const target = event.target as HTMLElement;
      if (target.closest("[role='menu']")) {
        return;
      }

      const menuButton = target.closest<HTMLElement>("button[aria-haspopup='menu']");
      if (
        menuButton &&
        (event.key === "ArrowDown" ||
          event.key === "ArrowUp" ||
          event.key === "Enter" ||
          event.key === " ")
      ) {
        return;
      }

      const items = getToolbarItems(toolbar);
      const currentIndex = items.findIndex(
        (item) => item === target || item.contains(target),
      );
      if (currentIndex < 0 || items.length === 0) {
        return;
      }

      const rtl = orientation === "horizontal" && isRtlElement(toolbar);
      const nextKey =
        orientation === "vertical" ? "ArrowDown" : rtl ? "ArrowLeft" : "ArrowRight";
      const prevKey =
        orientation === "vertical" ? "ArrowUp" : rtl ? "ArrowRight" : "ArrowLeft";

      let nextIndex = currentIndex;
      if (event.key === nextKey) {
        nextIndex = (currentIndex + 1) % items.length;
      } else if (event.key === prevKey) {
        nextIndex = (currentIndex - 1 + items.length) % items.length;
      } else if (event.key === "Home") {
        nextIndex = 0;
      } else if (event.key === "End") {
        nextIndex = items.length - 1;
      } else {
        return;
      }

      event.preventDefault();
      moveFocus(toolbar, items[nextIndex]);
    },
    [moveFocus, orientation],
  );

  const onFocusCapture = useCallback((event: FocusEvent<HTMLDivElement>) => {
    const toolbar = event.currentTarget;
    const target = event.target as HTMLElement;
    if (target.closest("[role='menu']")) {
      return;
    }
    const item = getToolbarItems(toolbar).find(
      (candidate) => candidate === target || candidate.contains(target),
    );
    if (item) {
      applyRovingTabIndex(toolbar, item);
    }
  }, []);

  return {
    orientation,
    toolbarRef,
    toolbarProps: {
      ref: toolbarRef,
      role: "toolbar",
      "aria-orientation": orientation,
      onKeyDown,
      onFocusCapture,
    },
  };
}
