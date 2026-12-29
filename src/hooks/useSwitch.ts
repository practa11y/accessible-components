import {
  useCallback,
  useId,
  useState,
  type ButtonHTMLAttributes,
  type LabelHTMLAttributes,
} from "react";

export interface UseSwitchOptions {
  defaultChecked?: boolean;
  checked?: boolean;
  onCheckedChange?: (checked: boolean) => void;
  disabled?: boolean;
  id?: string;
}

export interface UseSwitchResult {
  checked: boolean;
  setChecked: (checked: boolean) => void;
  buttonProps: ButtonHTMLAttributes<HTMLButtonElement> & {
    role: "switch";
    id: string;
    "aria-checked": boolean;
  };
  labelProps: LabelHTMLAttributes<HTMLLabelElement> & { htmlFor: string };
}

/**
 * Headless switch using a native button with `role="switch"`.
 *
 * A button is preferred over `<input type="checkbox" role="switch">` when the
 * control takes immediate effect: Enter and Space both toggle a button, the
 * control does not submit a surrounding form, and `aria-checked` maps cleanly
 * onto the on/off state. Use a checkbox when the value is submitted with a
 * form and only applied later.
 *
 * Pitfall: optional on/off text must not change the accessible name. Keep
 * that text `aria-hidden` and name the switch from its visible label.
 *
 * @see https://www.w3.org/WAI/ARIA/apg/patterns/switch/
 */
export function useSwitch({
  defaultChecked = false,
  checked,
  onCheckedChange,
  disabled = false,
  id,
}: UseSwitchOptions = {}): UseSwitchResult {
  const generatedId = useId();
  const switchId = id ?? generatedId;
  const [uncontrolled, setUncontrolled] = useState(defaultChecked);
  const isChecked = checked ?? uncontrolled;

  const setChecked = useCallback(
    (next: boolean) => {
      if (disabled) {
        return;
      }
      if (checked === undefined) {
        setUncontrolled(next);
      }
      onCheckedChange?.(next);
    },
    [checked, disabled, onCheckedChange],
  );

  const toggle = useCallback(() => {
    setChecked(!isChecked);
  }, [isChecked, setChecked]);

  return {
    checked: isChecked,
    setChecked,
    buttonProps: {
      type: "button",
      role: "switch",
      id: switchId,
      "aria-checked": isChecked,
      disabled,
      onClick: toggle,
    },
    labelProps: {
      htmlFor: switchId,
    },
  };
}
