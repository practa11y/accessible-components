import { useEffect, useId, useRef, type HTMLAttributes, type RefAttributes, type RefObject } from "react";
import { focusElement, safeScrollIntoView } from "../utils/focus";

export interface ErrorSummaryItem {
  fieldId: string;
  message: string;
}

export interface UseErrorSummaryOptions {
  errors: ErrorSummaryItem[];
  /** Focus the summary when errors appear, typically after submit. */
  autoFocus?: boolean;
}

export interface UseErrorSummaryResult {
  titleId: string;
  summaryRef: RefObject<HTMLDivElement | null>;
  summaryProps: HTMLAttributes<HTMLDivElement> &
    RefAttributes<HTMLDivElement> & {
      role: "alert";
      tabIndex: -1;
      "aria-labelledby": string;
    };
  titleProps: HTMLAttributes<HTMLHeadingElement> & { id: string };
  getErrorLinkProps: (fieldId: string) => {
    href: string;
    onClick: (event: { preventDefault: () => void }) => void;
  };
}

function focusField(fieldId: string): void {
  const target = document.getElementById(fieldId);
  if (!target) {
    return;
  }
  const nested = target.matches("input, select, textarea, button")
    ? target
    : target.querySelector<HTMLElement>("input, select, textarea, button");
  const focusTarget = nested ?? target;
  focusElement(focusTarget);
  safeScrollIntoView(focusTarget, { block: "center" });
}

/**
 * Headless GOV.UK-style error summary. Focus moves to the summary after
 * submit, and each link jumps to the matching field.
 *
 * @see https://design-system.service.gov.uk/components/error-summary/
 */
export function useErrorSummary({
  errors,
  autoFocus = true,
}: UseErrorSummaryOptions): UseErrorSummaryResult {
  const titleId = useId();
  const summaryRef = useRef<HTMLDivElement>(null);

  const errorKey = errors.map((error) => `${error.fieldId}:${error.message}`).join("|");

  useEffect(() => {
    if (!autoFocus || errorKey.length === 0) {
      return;
    }
    summaryRef.current?.focus();
  }, [autoFocus, errorKey]);

  return {
    titleId,
    summaryRef,
    summaryProps: {
      ref: summaryRef,
      role: "alert",
      tabIndex: -1,
      "aria-labelledby": titleId,
    },
    titleProps: { id: titleId },
    getErrorLinkProps: (fieldId: string) => ({
      href: `#${fieldId}`,
      onClick: (event) => {
        event.preventDefault();
        focusField(fieldId);
      },
    }),
  };
}
