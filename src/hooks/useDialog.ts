import {
  useCallback,
  useEffect,
  useId,
  useRef,
  type ButtonHTMLAttributes,
  type HTMLAttributes,
  type KeyboardEvent,
  type RefAttributes,
  type RefObject,
} from "react";
import { focusElement, getFocusableElements, setBackgroundInert } from "../utils/focus";

export interface UseDialogOptions {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** When true, clicking the backdrop closes the dialog. */
  closeOnBackdropClick?: boolean;
  initialFocusRef?: RefObject<HTMLElement | null>;
}

export interface UseDialogResult {
  titleId: string;
  descriptionId: string;
  dialogRef: RefObject<HTMLDivElement | null>;
  rootRef: RefObject<HTMLDivElement | null>;
  triggerRef: RefObject<HTMLButtonElement | null>;
  getTriggerProps: () => ButtonHTMLAttributes<HTMLButtonElement> & {
    "aria-haspopup": "dialog";
    "aria-expanded": boolean;
  };
  dialogProps: HTMLAttributes<HTMLDivElement> &
    RefAttributes<HTMLDivElement> & {
      role: "dialog";
      "aria-modal": true;
      "aria-labelledby": string;
      tabIndex: -1;
    };
  titleProps: HTMLAttributes<HTMLHeadingElement> & { id: string };
  descriptionProps: HTMLAttributes<HTMLParagraphElement> & { id: string };
  closeButtonProps: ButtonHTMLAttributes<HTMLButtonElement>;
  backdropProps: HTMLAttributes<HTMLDivElement>;
}

/**
 * Headless modal dialog behaviour: focus trap, `inert` background, Escape,
 * and focus restoration to the trigger.
 *
 * Pitfall: never rely on `aria-hidden` alone for the background. Use `inert`
 * so keyboard and pointer users cannot reach obscured content.
 *
 * @see https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/
 */
export function useDialog({
  open,
  onOpenChange,
  closeOnBackdropClick = true,
  initialFocusRef,
}: UseDialogOptions): UseDialogResult {
  const titleId = useId();
  const descriptionId = useId();
  const dialogRef = useRef<HTMLDivElement>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const previouslyFocusedRef = useRef<HTMLElement | null>(null);

  const close = useCallback(() => onOpenChange(false), [onOpenChange]);

  useEffect(() => {
    if (!open) {
      return;
    }

    previouslyFocusedRef.current =
      document.activeElement instanceof HTMLElement ? document.activeElement : triggerRef.current;

    const restoreInert = setBackgroundInert(rootRef.current ?? dialogRef.current);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const focusDialog = () => {
      const dialog = dialogRef.current;
      if (!dialog) {
        return;
      }
      if (initialFocusRef?.current) {
        initialFocusRef.current.focus();
        return;
      }
      const focusable = getFocusableElements(dialog);
      focusElement(focusable[0] ?? dialog);
    };

    focusDialog();
    const frame = window.requestAnimationFrame(focusDialog);

    return () => {
      window.cancelAnimationFrame(frame);
      restoreInert();
      document.body.style.overflow = previousOverflow;
      const restoreTarget = previouslyFocusedRef.current ?? triggerRef.current;
      restoreTarget?.focus();
    };
  }, [open, initialFocusRef]);

  const onDialogKeyDown = useCallback(
    (event: KeyboardEvent<HTMLDivElement>) => {
      if (event.key === "Escape") {
        event.stopPropagation();
        close();
        return;
      }
      if (event.key !== "Tab") {
        return;
      }
      const dialog = dialogRef.current;
      if (!dialog) {
        return;
      }
      const focusable = getFocusableElements(dialog);
      if (focusable.length === 0) {
        event.preventDefault();
        dialog.focus();
        return;
      }
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      const active = document.activeElement;
      if (event.shiftKey && (active === first || active === dialog)) {
        event.preventDefault();
        last?.focus();
        return;
      }
      if (!event.shiftKey && active === last) {
        event.preventDefault();
        first?.focus();
      }
    },
    [close],
  );

  return {
    titleId,
    descriptionId,
    dialogRef,
    rootRef,
    triggerRef,
    getTriggerProps: () => ({
      type: "button",
      ref: triggerRef,
      "aria-haspopup": "dialog",
      "aria-expanded": open,
      onClick: () => onOpenChange(true),
    }),
    dialogProps: {
      ref: dialogRef,
      role: "dialog",
      "aria-modal": true,
      "aria-labelledby": titleId,
      tabIndex: -1,
      onKeyDown: onDialogKeyDown,
    },
    titleProps: { id: titleId },
    descriptionProps: { id: descriptionId },
    closeButtonProps: {
      type: "button",
      onClick: close,
    },
    backdropProps: {
      "aria-hidden": true,
      onMouseDown: () => {
        if (closeOnBackdropClick) {
          close();
        }
      },
    },
  };
}
