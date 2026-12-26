import {
  cloneElement,
  isValidElement,
  type ReactElement,
  type ReactNode,
} from "react";
import { useFormField } from "../hooks/useFormField";

export interface FormFieldControlProps {
  id: string;
  "aria-describedby"?: string;
  "aria-invalid"?: true;
}

export interface FormFieldProps {
  id?: string;
  label: string;
  hint?: string;
  error?: string;
  children: ReactElement | ((props: FormFieldControlProps) => ReactNode);
  className?: string;
}

/**
 * GOV.UK-style field with a visible label, optional hint, and inline error.
 * Hint and error ids are listed in `aria-describedby` in that order.
 */
export function FormField({ id, label, hint, error, children, className }: FormFieldProps) {
  const field = useFormField({ id, hint, error });

  const control =
    typeof children === "function"
      ? children(field.controlProps)
      : isValidElement(children)
        ? cloneElement(children as ReactElement<FormFieldControlProps>, field.controlProps)
        : children;

  return (
    <div
      className={["p11y-field", error ? "p11y-field--error" : "", className]
        .filter(Boolean)
        .join(" ")}
    >
      <label className="p11y-field__label" {...field.labelProps}>
        {label}
      </label>
      {hint ? (
        <div className="p11y-field__hint" {...field.hintProps}>
          {hint}
        </div>
      ) : null}
      {error ? (
        <p className="p11y-field__error" {...field.errorProps}>
          <span className="p11y-field__error-prefix">Error:</span> {error}
        </p>
      ) : null}
      {control}
    </div>
  );
}
