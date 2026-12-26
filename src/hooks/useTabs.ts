import {
  useCallback,
  useId,
  useMemo,
  useState,
  type ButtonHTMLAttributes,
  type HTMLAttributes,
  type KeyboardEvent,
} from "react";

export type TabsActivationMode = "automatic" | "manual";
export type TabsOrientation = "horizontal" | "vertical";

export interface UseTabsOptions {
  defaultValue: string;
  value?: string;
  onValueChange?: (value: string) => void;
  /**
   * `automatic` selects a tab as soon as it is focused.
   * `manual` moves focus with arrows and selects with Enter or Space.
   */
  activationMode?: TabsActivationMode;
  orientation?: TabsOrientation;
}

export interface UseTabsResult {
  value: string;
  setValue: (value: string) => void;
  activationMode: TabsActivationMode;
  orientation: TabsOrientation;
  listProps: HTMLAttributes<HTMLDivElement> & {
    role: "tablist";
    "aria-orientation": TabsOrientation;
  };
  getTabProps: (
    tabValue: string,
    disabled?: boolean,
  ) => ButtonHTMLAttributes<HTMLButtonElement> & {
    role: "tab";
    id: string;
    "aria-selected": boolean;
    "aria-controls": string;
    tabIndex: number;
  };
  getPanelProps: (tabValue: string) => HTMLAttributes<HTMLDivElement> & {
    role: "tabpanel";
    id: string;
    "aria-labelledby": string;
    hidden: boolean;
    tabIndex: number;
  };
}

/**
 * Headless WAI-ARIA tabs with automatic or manual activation.
 *
 * Pitfall: in manual mode, arrow keys must move focus without changing
 * `aria-selected`. Enter or Space then activates the focused tab.
 *
 * @see https://www.w3.org/WAI/ARIA/apg/patterns/tabs/
 */
export function useTabs({
  defaultValue,
  value,
  onValueChange,
  activationMode = "automatic",
  orientation = "horizontal",
}: UseTabsOptions): UseTabsResult {
  const baseId = useId();
  const [uncontrolled, setUncontrolled] = useState(defaultValue);
  const current = value ?? uncontrolled;

  const setValue = useCallback(
    (next: string) => {
      if (value === undefined) {
        setUncontrolled(next);
      }
      onValueChange?.(next);
    },
    [onValueChange, value],
  );

  const getTabProps = useCallback(
    (tabValue: string, disabled = false) => {
      const selected = current === tabValue;
      return {
        type: "button" as const,
        role: "tab" as const,
        id: `${baseId}-tab-${tabValue}`,
        "aria-selected": selected,
        "aria-controls": `${baseId}-panel-${tabValue}`,
        tabIndex: selected ? 0 : -1,
        disabled,
        onClick: () => setValue(tabValue),
        onKeyDown: (event: KeyboardEvent<HTMLButtonElement>) => {
          if (activationMode === "manual" && (event.key === "Enter" || event.key === " ")) {
            event.preventDefault();
            setValue(tabValue);
          }
        },
      };
    },
    [activationMode, baseId, current, setValue],
  );

  const getPanelProps = useCallback(
    (tabValue: string) => ({
      role: "tabpanel" as const,
      id: `${baseId}-panel-${tabValue}`,
      "aria-labelledby": `${baseId}-tab-${tabValue}`,
      hidden: current !== tabValue,
      tabIndex: 0,
    }),
    [baseId, current],
  );

  const onListKeyDown = useCallback(
    (event: KeyboardEvent<HTMLDivElement>) => {
      const list = event.currentTarget;
      const tabs = Array.from(list.querySelectorAll<HTMLButtonElement>('[role="tab"]:not([disabled])'));
      const currentIndex = tabs.findIndex((tab) => tab === document.activeElement);
      if (currentIndex < 0 || tabs.length === 0) {
        return;
      }

      const nextKey = orientation === "horizontal" ? "ArrowRight" : "ArrowDown";
      const prevKey = orientation === "horizontal" ? "ArrowLeft" : "ArrowUp";
      let nextIndex = currentIndex;

      if (event.key === nextKey) {
        nextIndex = (currentIndex + 1) % tabs.length;
      } else if (event.key === prevKey) {
        nextIndex = (currentIndex - 1 + tabs.length) % tabs.length;
      } else if (event.key === "Home") {
        nextIndex = 0;
      } else if (event.key === "End") {
        nextIndex = tabs.length - 1;
      } else {
        return;
      }

      event.preventDefault();
      const nextTab = tabs[nextIndex];
      nextTab?.focus();
      if (activationMode === "automatic") {
        nextTab?.click();
      }
    },
    [activationMode, orientation],
  );

  const listProps = useMemo(
    () => ({
      role: "tablist" as const,
      "aria-orientation": orientation,
      onKeyDown: onListKeyDown,
    }),
    [onListKeyDown, orientation],
  );

  return {
    value: current,
    setValue,
    activationMode,
    orientation,
    listProps,
    getTabProps,
    getPanelProps,
  };
}
