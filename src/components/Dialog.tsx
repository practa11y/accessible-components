import type { ReactNode } from "react";
import { createPortal } from "react-dom";
import { useDialog } from "../hooks/useDialog";

export interface DialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description?: string;
  children?: ReactNode;
  closeOnBackdropClick?: boolean;
  closeLabel?: string;
}

/**
 * Styled modal dialog with focus trap, Escape dismissal, inert background,
 * and a 44×44 CSS pixel close control.
 */
export function Dialog({
  open,
  onOpenChange,
  title,
  description,
  children,
  closeOnBackdropClick = true,
  closeLabel = "Close dialog",
}: DialogProps) {
  const dialog = useDialog({ open, onOpenChange, closeOnBackdropClick });

  if (!open) {
    return null;
  }

  return createPortal(
    <div className="p11y-dialog-root" ref={dialog.rootRef}>
      <div className="p11y-dialog-backdrop" {...dialog.backdropProps} />
      <div
        className="p11y-dialog"
        {...dialog.dialogProps}
        aria-describedby={description ? dialog.descriptionId : undefined}
      >
        <div className="p11y-dialog__header">
          <h2 className="p11y-dialog__title" {...dialog.titleProps}>
            {title}
          </h2>
          <button
            className="p11y-dialog__close"
            aria-label={closeLabel}
            {...dialog.closeButtonProps}
          >
            <span aria-hidden="true">×</span>
          </button>
        </div>
        {description ? (
          <p className="p11y-dialog__description" {...dialog.descriptionProps}>
            {description}
          </p>
        ) : null}
        <div className="p11y-dialog__body">{children}</div>
      </div>
    </div>,
    document.body,
  );
}
