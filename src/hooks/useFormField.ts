import { useId, type HTMLAttributes, type LabelHTMLAttributes } from "react";
import { describedBy } from "../utils/describedBy";

export interface UseFormFieldOptions {
  id?: string;
  hint?: string;
  error?: string;
}

export interface UseFormFieldResult {
  fieldId: string;
  hintId: string | undefined;
  errorId: string | undefined;
  describedBy: string | undefined;
  invalid: boolean;
  labelProps: LabelHTMLAttributes<HTMLLabelElement> & { htmlFor: string };
  hintProps: HTMLAttributes<HTMLDivElement> & { id: string };
  errorProps: HTMLAttributes<HTMLParagraphElement> & { id: string };
  controlProps: {
    id: string;
    "aria-describedby"?: string;
    "aria-invalid"?: true;
  };
}

/**
 * Headless field wiring for labels, hints, and errors.
 *
 * `aria-describedby` lists the hint first, then the error. Set
 * `aria-invalid="true"` only when an error is present.
 *
 * @see https://design-system.service.gov.uk/components/text-input/
 */
export function useFormField({ id, hint, error }: UseFormFieldOptions = {}): UseFormFieldResult {
  const generatedId = useId();
  const fieldId = id ?? generatedId;
  const hintId = hint ? `${fieldId}-hint` : undefined;
  const errorId = error ? `${fieldId}-error` : undefined;
  const description = describedBy(hintId, errorId);

  return {
    fieldId,
    hintId,
    errorId,
    describedBy: description,
    invalid: Boolean(error),
    labelProps: { htmlFor: fieldId },
    hintProps: { id: hintId ?? `${fieldId}-hint` },
    errorProps: { id: errorId ?? `${fieldId}-error` },
    controlProps: {
      id: fieldId,
      "aria-describedby": description,
      "aria-invalid": error ? true : undefined,
    },
  };
}
