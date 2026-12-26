import type { AnchorHTMLAttributes, MouseEvent, ReactNode } from "react";
import { moveFocusToHashTarget } from "../utils/focus";

export interface SkipLinkProps extends Omit<AnchorHTMLAttributes<HTMLAnchorElement>, "href"> {
  /** Hash target that receives focus. Defaults to `#main-content`. */
  href?: string;
  children?: ReactNode;
}

/**
 * Visually hidden bypass link that becomes visible on focus and moves
 * keyboard focus to the main landmark. Pair the target with `tabIndex={-1}`.
 *
 * @see https://www.w3.org/WAI/WCAG22/Understanding/bypass-blocks.html
 */
export function SkipLink({
  href = "#main-content",
  children = "Skip to main content",
  className,
  onClick,
  ...rest
}: SkipLinkProps) {
  const classes = ["p11y-skip-link", className].filter(Boolean).join(" ");

  function handleClick(event: MouseEvent<HTMLAnchorElement>) {
    onClick?.(event);
    if (event.defaultPrevented) {
      return;
    }
    const moved = moveFocusToHashTarget(href);
    if (moved) {
      event.preventDefault();
    }
  }

  return (
    <a {...rest} className={classes} href={href} onClick={handleClick}>
      {children}
    </a>
  );
}
