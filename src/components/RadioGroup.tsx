import { useChoiceGroup } from "../hooks/useChoiceGroup";

export interface RadioOption {
  value: string;
  label: string;
  hint?: string;
  disabled?: boolean;
}

export interface RadioGroupProps {
  id?: string;
  legend: string;
  name: string;
  options: RadioOption[];
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  hint?: string;
  error?: string;
  className?: string;
}

/**
 * Semantic radio group using `fieldset` and `legend`, with 44×44 CSS pixel
 * targets and hint/error text wired through `aria-describedby`.
 */
export function RadioGroup({
  id,
  legend,
  name,
  options,
  value,
  defaultValue,
  onValueChange,
  hint,
  error,
  className,
}: RadioGroupProps) {
  const group = useChoiceGroup({ id, hint, error });

  return (
    <fieldset
      className={["p11y-choice", error ? "p11y-choice--error" : "", className]
        .filter(Boolean)
        .join(" ")}
      {...group.fieldsetProps}
    >
      <legend className="p11y-choice__legend">{legend}</legend>
      {hint ? (
        <div className="p11y-choice__hint" {...group.hintProps}>
          {hint}
        </div>
      ) : null}
      {error ? (
        <p className="p11y-choice__error" {...group.errorProps}>
          <span className="p11y-field__error-prefix">Error:</span> {error}
        </p>
      ) : null}
      <div className="p11y-choice__options">
        {options.map((option, index) => {
          const optionId = group.getOptionId(option.value, index);
          return (
            <label key={option.value} className="p11y-choice__option" htmlFor={optionId}>
              <input
                id={optionId}
                className="p11y-choice__input"
                type="radio"
                name={name}
                value={option.value}
                disabled={option.disabled}
                checked={value === undefined ? undefined : value === option.value}
                defaultChecked={value === undefined ? defaultValue === option.value : undefined}
                onChange={() => onValueChange?.(option.value)}
              />
              <span className="p11y-choice__label">
                {option.label}
                {option.hint ? <span className="p11y-choice__option-hint">{option.hint}</span> : null}
              </span>
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}
