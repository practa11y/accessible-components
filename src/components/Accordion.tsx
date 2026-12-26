import {
  createContext,
  useContext,
  type ReactNode,
} from "react";
import {
  useAccordion,
  type AccordionType,
  type UseAccordionResult,
} from "../hooks/useAccordion";

const AccordionContext = createContext<UseAccordionResult | null>(null);
const AccordionItemContext = createContext<string | null>(null);

function useAccordionContext(component: string): UseAccordionResult {
  const context = useContext(AccordionContext);
  if (!context) {
    throw new Error(`${component} must be used within <Accordion>.`);
  }
  return context;
}

function useItemValue(component: string): string {
  const value = useContext(AccordionItemContext);
  if (!value) {
    throw new Error(`${component} must be used within <Accordion.Item>.`);
  }
  return value;
}

export interface AccordionProps {
  type?: AccordionType;
  collapsible?: boolean;
  defaultValue?: string | string[];
  children: ReactNode;
  className?: string;
}

/**
 * Styled accordion with single or multiple expansion and APG arrow-key support.
 */
export function Accordion({
  type = "single",
  collapsible = true,
  defaultValue,
  children,
  className,
}: AccordionProps) {
  const accordion = useAccordion({ type, collapsible, defaultValue });

  return (
    <AccordionContext.Provider value={accordion}>
      <div
        ref={accordion.rootRef}
        className={["p11y-accordion", className].filter(Boolean).join(" ")}
        onKeyDown={accordion.onKeyDown}
      >
        {children}
      </div>
    </AccordionContext.Provider>
  );
}

function AccordionItem({ value, children }: { value: string; children: ReactNode }) {
  return (
    <AccordionItemContext.Provider value={value}>
      <div className="p11y-accordion__item">{children}</div>
    </AccordionItemContext.Provider>
  );
}

function AccordionHeader({
  children,
  as: Heading = "h3",
}: {
  children: ReactNode;
  as?: "h2" | "h3" | "h4" | "h5" | "h6";
}) {
  return <Heading className="p11y-accordion__header">{children}</Heading>;
}

function AccordionTrigger({ children }: { children: ReactNode }) {
  const accordion = useAccordionContext("Accordion.Trigger");
  const value = useItemValue("Accordion.Trigger");
  const item = accordion.getItem(value);

  return (
    <button
      className="p11y-accordion__trigger"
      data-p11y-accordion-trigger=""
      {...item.triggerProps}
    >
      <span className="p11y-accordion__trigger-label">{children}</span>
      <span className="p11y-accordion__icon" aria-hidden="true">
        {item.expanded ? "−" : "+"}
      </span>
    </button>
  );
}

function AccordionContent({ children }: { children: ReactNode }) {
  const accordion = useAccordionContext("Accordion.Content");
  const value = useItemValue("Accordion.Content");
  const item = accordion.getItem(value);

  return (
    <div className="p11y-accordion__content" {...item.panelProps}>
      {children}
    </div>
  );
}

Accordion.Item = AccordionItem;
Accordion.Header = AccordionHeader;
Accordion.Trigger = AccordionTrigger;
Accordion.Content = AccordionContent;

export type {
  AccordionItemProps,
  AccordionHeaderProps,
  AccordionTriggerProps,
  AccordionContentProps,
} from "./accordion-types";
