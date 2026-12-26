import {
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
  type HTMLAttributes,
  type KeyboardEvent,
  type RefAttributes,
  type RefObject,
} from "react";

export interface UseTooltipOptions {
  /** Controlled visibility. */
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** Delay before showing on hover, in milliseconds. */
  showDelay?: number;
  /** Delay before hiding after pointer leave, so the tooltip stays hoverable. */
  hideDelay?: number;
}

export interface UseTooltipResult {
  open: boolean;
  tooltipId: string;
  triggerRef: RefObject<HTMLElement | null>;
  tooltipRef: RefObject<HTMLDivElement | null>;
  show: () => void;
  hide: () => void;
  getTriggerProps: <T extends HTMLElement = HTMLElement>() => HTMLAttributes<T> &
    RefAttributes<T> & {
      "aria-describedby"?: string;
    };
  tooltipProps: HTMLAttributes<HTMLDivElement> &
    RefAttributes<HTMLDivElement> & {
      role: "tooltip";
      id: string;
      hidden: boolean;
    };
}

/**
 * Headless tooltip that meets WCAG 2.2 1.4.13 Content on Hover or Focus.
 *
 * The tooltip opens on hover and keyboard focus, stays visible while the
 * pointer is over the trigger or the tooltip, and dismisses with Escape
 * without moving focus or the pointer.
 *
 * Pitfall: never put buttons, links, or other interactive controls inside a
 * tooltip. Use a popover or dialog for interactive content.
 *
 * @see https://www.w3.org/WAI/WCAG22/Understanding/content-on-hover-or-focus.html
 * @see https://www.w3.org/WAI/ARIA/apg/patterns/tooltip/
 */
export function useTooltip({
  open,
  defaultOpen = false,
  onOpenChange,
  showDelay = 0,
  hideDelay = 200,
}: UseTooltipOptions = {}): UseTooltipResult {
  const tooltipId = useId();
  const triggerRef = useRef<HTMLElement | null>(null);
  const tooltipRef = useRef<HTMLDivElement | null>(null);
  const [uncontrolled, setUncontrolled] = useState(defaultOpen);
  const isOpen = open ?? uncontrolled;
  const dismissedRef = useRef(false);
  const hoverTriggerRef = useRef(false);
  const hoverTooltipRef = useRef(false);
  const focusRef = useRef(false);
  const showTimerRef = useRef<number | undefined>(undefined);
  const hideTimerRef = useRef<number | undefined>(undefined);

  const setOpen = useCallback(
    (next: boolean) => {
      if (open === undefined) {
        setUncontrolled(next);
      }
      onOpenChange?.(next);
    },
    [onOpenChange, open],
  );

  const clearTimers = useCallback(() => {
    if (showTimerRef.current !== undefined) {
      window.clearTimeout(showTimerRef.current);
      showTimerRef.current = undefined;
    }
    if (hideTimerRef.current !== undefined) {
      window.clearTimeout(hideTimerRef.current);
      hideTimerRef.current = undefined;
    }
  }, []);

  const show = useCallback(() => {
    if (dismissedRef.current) {
      return;
    }
    clearTimers();
    if (showDelay <= 0) {
      setOpen(true);
      return;
    }
    showTimerRef.current = window.setTimeout(() => {
      if (!dismissedRef.current) {
        setOpen(true);
      }
    }, showDelay);
  }, [clearTimers, setOpen, showDelay]);

  const hide = useCallback(() => {
    clearTimers();
    setOpen(false);
  }, [clearTimers, setOpen]);

  const stillActive = useCallback(
    () => hoverTriggerRef.current || hoverTooltipRef.current || focusRef.current,
    [],
  );

  const scheduleHide = useCallback(() => {
    clearTimers();
    hideTimerRef.current = window.setTimeout(() => {
      if (!stillActive()) {
        dismissedRef.current = false;
        setOpen(false);
      }
    }, hideDelay);
  }, [clearTimers, hideDelay, setOpen, stillActive]);

  useEffect(() => {
    if (!isOpen) {
      return;
    }
    const onKeyDown = (event: globalThis.KeyboardEvent) => {
      if (event.key !== "Escape") {
        return;
      }
      event.preventDefault();
      dismissedRef.current = true;
      hide();
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [hide, isOpen]);

  useEffect(() => () => clearTimers(), [clearTimers]);

  const getTriggerProps = useCallback(
    <T extends HTMLElement = HTMLElement>() =>
      ({
        ref: triggerRef as RefObject<T | null>,
        "aria-describedby": isOpen ? tooltipId : undefined,
        onMouseEnter: () => {
          hoverTriggerRef.current = true;
          show();
        },
        onMouseLeave: () => {
          hoverTriggerRef.current = false;
          scheduleHide();
        },
        onFocus: () => {
          focusRef.current = true;
          dismissedRef.current = false;
          show();
        },
        onBlur: () => {
          focusRef.current = false;
          scheduleHide();
        },
        onKeyDown: (event: KeyboardEvent<T>) => {
          if (event.key === "Escape" && isOpen) {
            event.preventDefault();
            dismissedRef.current = true;
            hide();
          }
        },
      }) as HTMLAttributes<T> & RefAttributes<T> & { "aria-describedby"?: string },
    [hide, isOpen, scheduleHide, show, tooltipId],
  );

  return {
    open: isOpen,
    tooltipId,
    triggerRef,
    tooltipRef,
    show,
    hide,
    getTriggerProps,
    tooltipProps: {
      ref: tooltipRef,
      role: "tooltip",
      id: tooltipId,
      hidden: !isOpen,
      onMouseEnter: () => {
        hoverTooltipRef.current = true;
        show();
      },
      onMouseLeave: () => {
        hoverTooltipRef.current = false;
        scheduleHide();
      },
    },
  };
}
