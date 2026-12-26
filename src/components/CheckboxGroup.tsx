import { useChoiceGroup } from "../hooks/useChoiceGroup";

export interface CheckboxOption {
  value: string;
  label: string;
  hint?: string;
  disabled?: boolean;
}

export interface CheckboxGroupProps {
  id?: string;
  legend: string;
  name: string;
  options: CheckboxOption[];
  values?: string[];
  defaultValues?: string[];
  onValuesChange?: (values: string[]) => void;
  hint?: string;
  error?: string;
  className?: string;
}

/**
 * Semantic checkbox group using `fieldset` and `legend`, with 44×44 CSS pixel
 * targets and hint/error text wired through `aria-describedby`.
 */
export function CheckboxGroup({
  id,
  legend,
  name,
  options,
  values,
  defaultValues = [],
  onValuesChange,
  hint,
  error,
  className,
}: CheckboxGroupProps) {
  const group = useChoiceGroup({ id, hint, error });
  const selected = values ?? defaultValues;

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
          const checked = selected.includes(option.value);
          return (
            <label key={option.value} className="p11y-choice__option" htmlFor={optionId}>
              <input
                id={optionId}
                className="p11y-choice__input"
                type="checkbox"
                name={name}
                value={option.value}
                disabled={option.disabled}
                checked={values === undefined ? undefined : checked}
                defaultChecked={values === undefined ? defaultValues.includes(option.value) : undefined}
                onChange={(event) => {
                  if (!onValuesChange) {
                    return;
                  }
                  const next = event.target.checked
                    ? [...selected, option.value]
                    : selected.filter((item) => item !== option.value);
                  onValuesChange(next);
                }}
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
