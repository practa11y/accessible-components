import type { ReactNode } from "react";

export interface AccordionItemProps {
  value: string;
  children: ReactNode;
}

export interface AccordionHeaderProps {
  children: ReactNode;
  as?: "h2" | "h3" | "h4" | "h5" | "h6";
}

export interface AccordionTriggerProps {
  children: ReactNode;
}

export interface AccordionContentProps {
  children: ReactNode;
}
