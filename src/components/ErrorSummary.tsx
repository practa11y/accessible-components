import { useErrorSummary, type ErrorSummaryItem } from "../hooks/useErrorSummary";

export interface ErrorSummaryProps {
  title?: string;
  errors: ErrorSummaryItem[];
  autoFocus?: boolean;
  className?: string;
}

/**
 * GOV.UK-style error summary. Focus the summary after a failed submit, then
 * let each link move focus to the matching field (WCAG 3.3.1, 3.3.3).
 */
export function ErrorSummary({
  title = "There is a problem",
  errors,
  autoFocus = true,
  className,
}: ErrorSummaryProps) {
  const summary = useErrorSummary({ errors, autoFocus });

  if (errors.length === 0) {
    return null;
  }

  return (
    <div
      className={["p11y-error-summary", className].filter(Boolean).join(" ")}
      {...summary.summaryProps}
    >
      <h2 className="p11y-error-summary__title" {...summary.titleProps}>
        {title}
      </h2>
      <ul className="p11y-error-summary__list">
        {errors.map((error) => (
          <li key={error.fieldId}>
            <a {...summary.getErrorLinkProps(error.fieldId)}>{error.message}</a>
          </li>
        ))}
      </ul>
    </div>
  );
}

export type { ErrorSummaryItem };
