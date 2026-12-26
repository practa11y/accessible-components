import type { ReactNode } from "react";
import { useDisclosure, type UseDisclosureOptions } from "../hooks/useDisclosure";

export interface DisclosureProps extends UseDisclosureOptions {
  summary: ReactNode;
  children: ReactNode;
  className?: string;
}

/**
 * Styled standalone disclosure. The trigger is a native button with
 * `aria-expanded` and `aria-controls`.
 */
export function Disclosure({ summary, children, className, ...options }: DisclosureProps) {
  const disclosure = useDisclosure(options);

  return (
    <div className={["p11y-disclosure", className].filter(Boolean).join(" ")}>
      <button className="p11y-disclosure__button" {...disclosure.buttonProps}>
        {summary}
      </button>
      <div className="p11y-disclosure__panel" {...disclosure.panelProps}>
        {children}
      </div>
    </div>
  );
}
