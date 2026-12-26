import {
  useCallback,
  useId,
  useMemo,
  useRef,
  useState,
  type ButtonHTMLAttributes,
  type HTMLAttributes,
  type KeyboardEvent,
  type RefObject,
} from "react";

export type AccordionType = "single" | "multiple";

export interface UseAccordionOptions {
  /** `single` keeps one panel open; `multiple` allows several. */
  type?: AccordionType;
  /** When `type` is `single`, allow the open panel to collapse. */
  collapsible?: boolean;
  defaultValue?: string | string[];
}

export interface AccordionItemBindings {
  value: string;
  expanded: boolean;
  headerProps: HTMLAttributes<HTMLHeadingElement>;
  triggerProps: ButtonHTMLAttributes<HTMLButtonElement> & {
    id: string;
    "aria-expanded": boolean;
    "aria-controls": string;
  };
  panelProps: HTMLAttributes<HTMLDivElement> & {
    id: string;
    role: "region";
    "aria-labelledby": string;
    hidden: boolean;
  };
}

export interface UseAccordionResult {
  expanded: string[];
  toggle: (value: string) => void;
  getItem: (value: string) => AccordionItemBindings;
  onKeyDown: (event: KeyboardEvent<HTMLElement>) => void;
  rootRef: RefObject<HTMLDivElement | null>;
}

function normalizeDefault(type: AccordionType, defaultValue?: string | string[]): string[] {
  if (defaultValue === undefined) {
    return [];
  }
  if (type === "multiple") {
    return Array.isArray(defaultValue) ? defaultValue : [defaultValue];
  }
  return Array.isArray(defaultValue) ? defaultValue.slice(0, 1) : [defaultValue];
}

/**
 * Headless accordion state with APG keyboard support.
 *
 * ArrowUp / ArrowDown / Home / End move between headers. Enter and Space
 * activate the native button. Keep each trigger inside a heading element.
 *
 * Pitfall: do not use `div role="button"` for headers. Native buttons already
 * expose the correct role and keyboard behaviour.
 *
 * @see https://www.w3.org/WAI/ARIA/apg/patterns/accordion/
 */
export function useAccordion({
  type = "single",
  collapsible = true,
  defaultValue,
}: UseAccordionOptions = {}): UseAccordionResult {
  const baseId = useId();
  const rootRef = useRef<HTMLDivElement>(null);
  const [expanded, setExpanded] = useState<string[]>(() => normalizeDefault(type, defaultValue));

  const toggle = useCallback(
    (value: string) => {
      setExpanded((current) => {
        const isOpen = current.includes(value);
        if (type === "multiple") {
          return isOpen ? current.filter((item) => item !== value) : [...current, value];
        }
        if (isOpen) {
          return collapsible ? [] : current;
        }
        return [value];
      });
    },
    [collapsible, type],
  );

  const getItem = useCallback(
    (value: string): AccordionItemBindings => {
      const triggerId = `${baseId}-trigger-${value}`;
      const panelId = `${baseId}-panel-${value}`;
      const isExpanded = expanded.includes(value);
      return {
        value,
        expanded: isExpanded,
        headerProps: {},
        triggerProps: {
          type: "button",
          id: triggerId,
          "aria-expanded": isExpanded,
          "aria-controls": panelId,
          onClick: () => toggle(value),
        },
        panelProps: {
          id: panelId,
          role: "region",
          "aria-labelledby": triggerId,
          hidden: !isExpanded,
        },
      };
    },
    [baseId, expanded, toggle],
  );

  const onKeyDown = useCallback((event: KeyboardEvent<HTMLElement>) => {
    const root = rootRef.current;
    if (!root) {
      return;
    }
    const triggers = Array.from(
      root.querySelectorAll<HTMLButtonElement>("[data-p11y-accordion-trigger]"),
    );
    const currentIndex = triggers.findIndex((trigger) => trigger === document.activeElement);
    if (currentIndex < 0 || triggers.length === 0) {
      return;
    }

    if (event.key === "ArrowDown") {
      event.preventDefault();
      triggers[(currentIndex + 1) % triggers.length]?.focus();
      return;
    }
    if (event.key === "ArrowUp") {
      event.preventDefault();
      triggers[(currentIndex - 1 + triggers.length) % triggers.length]?.focus();
      return;
    }
    if (event.key === "Home") {
      event.preventDefault();
      triggers[0]?.focus();
      return;
    }
    if (event.key === "End") {
      event.preventDefault();
      triggers[triggers.length - 1]?.focus();
    }
  }, []);

  return useMemo(
    () => ({ expanded, toggle, getItem, onKeyDown, rootRef }),
    [expanded, toggle, getItem, onKeyDown],
  );
}
