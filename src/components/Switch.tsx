import type { ReactNode } from "react";
import { useSwitch, type UseSwitchOptions } from "../hooks/useSwitch";

export interface SwitchProps extends UseSwitchOptions {
  /** Visible label. This is the switch's accessible name. */
  label: ReactNode;
  /**
   * Optional on/off text shown beside the control. It is hidden from
   * assistive technology so it does not change the accessible name.
   */
  onLabel?: string;
  offLabel?: string;
  className?: string;
}

/**
 * Styled switch using a native button with `role="switch"` and `aria-checked`.
 * State is shown by thumb position and optional on/off text, not colour alone.
 */
export function Switch({
  label,
  onLabel,
  offLabel,
  className,
  ...options
}: SwitchProps) {
  const control = useSwitch(options);
  const stateText = control.checked ? onLabel : offLabel;
  const showState = Boolean(onLabel || offLabel);

  return (
    <div
      className={["p11y-switch", options.disabled ? "p11y-switch--disabled" : "", className]
        .filter(Boolean)
        .join(" ")}
    >
      <button className="p11y-switch__button" {...control.buttonProps}>
        <span className="p11y-switch__track" aria-hidden="true">
          <span className="p11y-switch__thumb" />
        </span>
        {showState ? (
          <span className="p11y-switch__state" aria-hidden="true">
            {stateText ?? (control.checked ? "On" : "Off")}
          </span>
        ) : null}
      </button>
      <label className="p11y-switch__label" {...control.labelProps}>
        {label}
      </label>
    </div>
  );
}
