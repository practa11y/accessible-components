import { useId, type FieldsetHTMLAttributes, type HTMLAttributes } from "react";
import { describedBy } from "../utils/describedBy";

export interface UseChoiceGroupOptions {
  id?: string;
  hint?: string;
  error?: string;
}

export interface UseChoiceGroupResult {
  groupId: string;
  hintId: string | undefined;
  errorId: string | undefined;
  fieldsetProps: FieldsetHTMLAttributes<HTMLFieldSetElement> & {
    id: string;
    "aria-describedby"?: string;
    "aria-invalid"?: true;
  };
  legendProps: HTMLAttributes<HTMLLegendElement>;
  hintProps: HTMLAttributes<HTMLDivElement> & { id: string };
  errorProps: HTMLAttributes<HTMLParagraphElement> & { id: string };
  getOptionId: (value: string, index: number) => string;
}

/**
 * Shared fieldset wiring for radio and checkbox groups.
 * The first option reuses `groupId` so error-summary links can land on a
 * focusable control.
 */
export function useChoiceGroup({ id, hint, error }: UseChoiceGroupOptions = {}): UseChoiceGroupResult {
  const generatedId = useId();
  const groupId = id ?? generatedId;
  const hintId = hint ? `${groupId}-hint` : undefined;
  const errorId = error ? `${groupId}-error` : undefined;

  return {
    groupId,
    hintId,
    errorId,
    fieldsetProps: {
      id: `${groupId}-fieldset`,
      "aria-describedby": describedBy(hintId, errorId),
      "aria-invalid": error ? true : undefined,
    },
    legendProps: {},
    hintProps: { id: hintId ?? `${groupId}-hint` },
    errorProps: { id: errorId ?? `${groupId}-error` },
    getOptionId: (_value, index) => (index === 0 ? groupId : `${groupId}-${index}`),
  };
}
