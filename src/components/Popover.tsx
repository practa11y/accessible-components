import type { ReactNode } from "react";
import { usePopover, type UsePopoverOptions } from "../hooks/usePopover";

export interface PopoverProps extends UsePopoverOptions {
  label: string;
  title?: string;
  children: ReactNode;
  className?: string;
  closeLabel?: string;
}

/**
 * Styled interactive popover. The trigger exposes `aria-expanded` and
 * `aria-controls`. Escape and outside click close the popup and restore
 * focus to the trigger.
 */
export function Popover({
  label,
  title,
  children,
  className,
  closeLabel = "Close popover",
  hasPopupDialog = false,
  ...options
}: PopoverProps) {
  const popover = usePopover({ hasPopupDialog, ...options });
  const heading = title ?? label;

  return (
    <div
      className={["p11y-popover", className].filter(Boolean).join(" ")}
      ref={popover.rootRef}
    >
      <button className="p11y-button p11y-popover__trigger" {...popover.triggerProps}>
        {label}
      </button>
      <div className="p11y-popover__panel" {...popover.popoverProps}>
        <div className="p11y-popover__header">
          <h3 className="p11y-popover__title" {...popover.titleProps}>
            {heading}
          </h3>
          <button
            className="p11y-popover__close"
            aria-label={closeLabel}
            {...popover.closeButtonProps}
          >
            <span aria-hidden="true">×</span>
          </button>
        </div>
        <div className="p11y-popover__body">{children}</div>
      </div>
    </div>
  );
}
