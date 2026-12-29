import {
  createContext,
  useContext,
  useState,
  type ButtonHTMLAttributes,
  type ReactNode,
} from "react";
import { useToolbar, type ToolbarOrientation, type UseToolbarResult } from "../hooks/useToolbar";

const ToolbarContext = createContext<UseToolbarResult | null>(null);

function useToolbarContext(component: string): UseToolbarResult {
  const context = useContext(ToolbarContext);
  if (!context) {
    throw new Error(`${component} must be used within <Toolbar>.`);
  }
  return context;
}

export interface ToolbarProps {
  children: ReactNode;
  orientation?: ToolbarOrientation;
  className?: string;
  "aria-label"?: string;
  "aria-labelledby"?: string;
}

/**
 * Styled toolbar with a single tab stop, arrow-key movement, and support for
 * buttons, toggle buttons, and radio-like groups.
 */
export function Toolbar({
  children,
  orientation = "horizontal",
  className,
  ...aria
}: ToolbarProps) {
  const toolbar = useToolbar({ orientation });

  return (
    <ToolbarContext.Provider value={toolbar}>
      <div
        className={["p11y-toolbar", className].filter(Boolean).join(" ")}
        data-orientation={orientation}
        {...toolbar.toolbarProps}
        {...aria}
      >
        {children}
      </div>
    </ToolbarContext.Provider>
  );
}

export interface ToolbarButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  /**
   * When true, the button stays focusable and is announced as disabled.
   * Native `disabled` removes the item from the toolbar arrow sequence.
   */
  disabledFocusable?: boolean;
}

function ToolbarButton({
  children,
  disabledFocusable = false,
  disabled,
  onClick,
  className,
  ...props
}: ToolbarButtonProps) {
  useToolbarContext("Toolbar.Button");
  return (
    <button
      type="button"
      className={["p11y-toolbar__button", className].filter(Boolean).join(" ")}
      data-p11y-toolbar-item=""
      disabled={disabled}
      aria-disabled={disabledFocusable ? true : undefined}
      onClick={(event) => {
        if (disabledFocusable) {
          event.preventDefault();
          return;
        }
        onClick?.(event);
      }}
      {...props}
    >
      {children}
    </button>
  );
}

export interface ToolbarToggleProps {
  children: ReactNode;
  pressed?: boolean;
  defaultPressed?: boolean;
  onPressedChange?: (pressed: boolean) => void;
  disabled?: boolean;
  disabledFocusable?: boolean;
  className?: string;
}

function ToolbarToggle({
  children,
  pressed,
  defaultPressed = false,
  onPressedChange,
  disabled = false,
  disabledFocusable = false,
  className,
}: ToolbarToggleProps) {
  useToolbarContext("Toolbar.Toggle");
  const [uncontrolled, setUncontrolled] = useState(defaultPressed);
  const isPressed = pressed ?? uncontrolled;

  return (
    <button
      type="button"
      className={["p11y-toolbar__button", className].filter(Boolean).join(" ")}
      data-p11y-toolbar-item=""
      aria-pressed={isPressed}
      disabled={disabled}
      aria-disabled={disabledFocusable ? true : undefined}
      onClick={() => {
        if (disabled || disabledFocusable) {
          return;
        }
        const next = !isPressed;
        if (pressed === undefined) {
          setUncontrolled(next);
        }
        onPressedChange?.(next);
      }}
    >
      {children}
    </button>
  );
}

interface ToolbarRadioGroupContextValue {
  value: string;
  setValue: (value: string) => void;
  disabled: boolean;
}

const ToolbarRadioGroupContext = createContext<ToolbarRadioGroupContextValue | null>(null);

export interface ToolbarRadioGroupProps {
  label: string;
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  disabled?: boolean;
  children: ReactNode;
  className?: string;
}

function ToolbarRadioGroup({
  label,
  value,
  defaultValue = "",
  onValueChange,
  disabled = false,
  children,
  className,
}: ToolbarRadioGroupProps) {
  useToolbarContext("Toolbar.RadioGroup");
  const [uncontrolled, setUncontrolled] = useState(defaultValue);
  const current = value ?? uncontrolled;

  function setValue(next: string) {
    if (disabled) {
      return;
    }
    if (value === undefined) {
      setUncontrolled(next);
    }
    onValueChange?.(next);
  }

  return (
    <ToolbarRadioGroupContext.Provider value={{ value: current, setValue, disabled }}>
      <div
        className={["p11y-toolbar__radiogroup", className].filter(Boolean).join(" ")}
        role="radiogroup"
        aria-label={label}
      >
        {children}
      </div>
    </ToolbarRadioGroupContext.Provider>
  );
}

export interface ToolbarRadioProps {
  value: string;
  children: ReactNode;
  disabled?: boolean;
  disabledFocusable?: boolean;
  className?: string;
}

function ToolbarRadio({
  value,
  children,
  disabled = false,
  disabledFocusable = false,
  className,
}: ToolbarRadioProps) {
  useToolbarContext("Toolbar.Radio");
  const group = useContext(ToolbarRadioGroupContext);
  if (!group) {
    throw new Error("Toolbar.Radio must be used within <Toolbar.RadioGroup>.");
  }
  const checked = group.value === value;
  const isDisabled = disabled || group.disabled;

  return (
    <button
      type="button"
      role="radio"
      className={["p11y-toolbar__button", className].filter(Boolean).join(" ")}
      data-p11y-toolbar-item=""
      aria-checked={checked}
      disabled={isDisabled}
      aria-disabled={disabledFocusable ? true : undefined}
      onClick={() => {
        if (isDisabled || disabledFocusable) {
          return;
        }
        group.setValue(value);
      }}
    >
      {children}
    </button>
  );
}

Toolbar.Button = ToolbarButton;
Toolbar.Toggle = ToolbarToggle;
Toolbar.RadioGroup = ToolbarRadioGroup;
Toolbar.Radio = ToolbarRadio;
