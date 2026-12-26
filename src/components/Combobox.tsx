import { useId } from "react";
import { useCombobox, type ComboboxItem } from "../hooks/useCombobox";

export interface ComboboxProps {
  label: string;
  items: ComboboxItem[];
  hint?: string;
  onSelect?: (item: ComboboxItem) => void;
  className?: string;
}

/**
 * Styled editable combobox with list autocomplete and a polite result count.
 */
export function Combobox({ label, items, hint, onSelect, className }: ComboboxProps) {
  const inputId = useId();
  const hintId = useId();
  const combobox = useCombobox({ items, onSelect });

  return (
    <div className={["p11y-combobox", className].filter(Boolean).join(" ")}>
      <label className="p11y-combobox__label" htmlFor={inputId}>
        {label}
      </label>
      {hint ? (
        <p id={hintId} className="p11y-combobox__hint">
          {hint}
        </p>
      ) : null}
      <input
        id={inputId}
        className="p11y-combobox__input"
        aria-describedby={hint ? hintId : undefined}
        {...combobox.inputProps}
      />
      <ul className="p11y-combobox__listbox" aria-label={label} {...combobox.listboxProps}>
        {combobox.filteredItems.map((item, index) => (
          <li key={item.id} className="p11y-combobox__option" {...combobox.getOptionProps(item, index)}>
            {item.label}
          </li>
        ))}
      </ul>
      <div className="p11y-combobox__status" {...combobox.statusProps}>
        {combobox.statusMessage}
      </div>
    </div>
  );
}
