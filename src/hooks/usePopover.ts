import {
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
  type ButtonHTMLAttributes,
  type HTMLAttributes,
  type KeyboardEvent,
  type RefAttributes,
  type RefObject,
} from "react";
import { focusElement, getFocusableElements } from "../utils/focus";

export interface UsePopoverOptions {
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /**
   * When true, the trigger exposes `aria-haspopup="dialog"` and the popup
   * uses `role="dialog"`. Leave false for a non-modal disclosure popover.
   */
  hasPopupDialog?: boolean;
  /** Move focus into the popover when it opens. Defaults to true. */
  autoFocus?: boolean;
}

export interface UsePopoverResult {
  open: boolean;
  setOpen: (open: boolean) => void;
  popoverId: string;
  titleId: string;
  triggerRef: RefObject<HTMLButtonElement | null>;
  popoverRef: RefObject<HTMLDivElement | null>;
  rootRef: RefObject<HTMLDivElement | null>;
  triggerProps: ButtonHTMLAttributes<HTMLButtonElement> &
    RefAttributes<HTMLButtonElement> & {
      "aria-expanded": boolean;
      "aria-controls": string;
      "aria-haspopup"?: "dialog";
    };
  popoverProps: HTMLAttributes<HTMLDivElement> &
    RefAttributes<HTMLDivElement> & {
      id: string;
      hidden: boolean;
      tabIndex: -1;
      role?: "dialog";
      "aria-labelledby"?: string;
    };
  titleProps: HTMLAttributes<HTMLHeadingElement> & { id: string };
  closeButtonProps: ButtonHTMLAttributes<HTMLButtonElement>;
}

/**
 * Headless interactive popover / disclosure popup.
 *
 * Escape closes the popover and returns focus to the trigger. Pointer
 * interaction outside the root also closes it. The popup is sized so it
 * can reflow at 320 CSS pixels without clipping.
 *
 * Pitfall: a tooltip is not a popover. Tooltips must not contain interactive
 * controls. Use this hook when the popup has links, fields, or buttons.
 *
 * @see https://www.w3.org/WAI/ARIA/apg/patterns/disclosure/
 */
export function usePopover({
  open,
  defaultOpen = false,
  onOpenChange,
  hasPopupDialog = false,
  autoFocus = true,
}: UsePopoverOptions = {}): UsePopoverResult {
  const popoverId = useId();
  const titleId = useId();
  const triggerRef = useRef<HTMLButtonElement>(null);
  const popoverRef = useRef<HTMLDivElement>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const [uncontrolled, setUncontrolled] = useState(defaultOpen);
  const isOpen = open ?? uncontrolled;

  const setOpen = useCallback(
    (next: boolean) => {
      if (open === undefined) {
        setUncontrolled(next);
      }
      onOpenChange?.(next);
    },
    [onOpenChange, open],
  );

  const close = useCallback(
    (restoreFocus: boolean) => {
      setOpen(false);
      if (restoreFocus) {
        triggerRef.current?.focus();
      }
    },
    [setOpen],
  );

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    if (autoFocus) {
      const popover = popoverRef.current;
      if (popover) {
        const focusable = getFocusableElements(popover);
        focusElement(focusable[0] ?? popover);
      }
    }

    const onPointerDown = (event: PointerEvent) => {
      const target = event.target;
      if (!(target instanceof Node)) {
        return;
      }
      if (rootRef.current?.contains(target)) {
        return;
      }
      const restore = popoverRef.current?.contains(document.activeElement) ?? false;
      close(restore);
    };

    const onKeyDown = (event: globalThis.KeyboardEvent) => {
      if (event.key !== "Escape") {
        return;
      }
      event.preventDefault();
      close(true);
    };

    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [autoFocus, close, isOpen]);

  const onTriggerKeyDown = useCallback(
    (event: KeyboardEvent<HTMLButtonElement>) => {
      if (event.key === "Escape" && isOpen) {
        event.preventDefault();
        close(true);
      }
    },
    [close, isOpen],
  );

  return {
    open: isOpen,
    setOpen,
    popoverId,
    titleId,
    triggerRef,
    popoverRef,
    rootRef,
    triggerProps: {
      type: "button",
      ref: triggerRef,
      "aria-expanded": isOpen,
      "aria-controls": popoverId,
      ...(hasPopupDialog ? { "aria-haspopup": "dialog" as const } : {}),
      onClick: () => setOpen(!isOpen),
      onKeyDown: onTriggerKeyDown,
    },
    popoverProps: {
      ref: popoverRef,
      id: popoverId,
      hidden: !isOpen,
      tabIndex: -1,
      role: hasPopupDialog ? "dialog" : undefined,
      "aria-labelledby": hasPopupDialog ? titleId : undefined,
    },
    titleProps: { id: titleId },
    closeButtonProps: {
      type: "button",
      onClick: () => close(true),
    },
  };
}
