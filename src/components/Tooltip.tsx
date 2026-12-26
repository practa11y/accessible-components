import {
  cloneElement,
  isValidElement,
  type HTMLAttributes,
  type ReactElement,
  type ReactNode,
} from "react";
import { useTooltip, type UseTooltipOptions } from "../hooks/useTooltip";

export interface TooltipProps extends UseTooltipOptions {
  /** Text or non-interactive content. Do not place controls inside a tooltip. */
  content: ReactNode;
  children: ReactElement;
  className?: string;
}

/**
 * Styled tooltip that opens on hover and keyboard focus, stays hoverable,
 * and dismisses with Escape. Content is exposed with `role="tooltip"` and
 * `aria-describedby`.
 */
export function Tooltip({ content, children, className, ...options }: TooltipProps) {
  const tooltip = useTooltip(options);

  if (!isValidElement(children)) {
    throw new Error("Tooltip requires a single React element as its trigger.");
  }

  const trigger = cloneElement(
    children as ReactElement<HTMLAttributes<HTMLElement>>,
    tooltip.getTriggerProps(),
  );

  return (
    <span className={["p11y-tooltip", className].filter(Boolean).join(" ")}>
      {trigger}
      <span className="p11y-tooltip__popup" {...tooltip.tooltipProps}>
        {content}
      </span>
    </span>
  );
}
