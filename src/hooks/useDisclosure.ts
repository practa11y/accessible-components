import { useId, useState, type ButtonHTMLAttributes, type HTMLAttributes } from "react";

export interface UseDisclosureOptions {
  /** Initial expanded state for uncontrolled usage. */
  defaultOpen?: boolean;
  /** Controlled expanded state. */
  open?: boolean;
  /** Called whenever the expanded state should change. */
  onOpenChange?: (open: boolean) => void;
}

export interface UseDisclosureResult {
  open: boolean;
  setOpen: (open: boolean) => void;
  buttonProps: ButtonHTMLAttributes<HTMLButtonElement> & {
    "aria-expanded": boolean;
    "aria-controls": string;
  };
  panelProps: HTMLAttributes<HTMLDivElement> & {
    id: string;
    hidden: boolean;
  };
}

/**
 * Headless disclosure state for a single show/hide region.
 *
 * Pair `buttonProps` with a native `<button>` and `panelProps` with the
 * controlled region. Do not put interactive content in a collapsed panel
 * without hiding it from the tab order — `hidden` does that for you.
 *
 * @see https://www.w3.org/WAI/ARIA/apg/patterns/disclosure/
 */
export function useDisclosure({
  defaultOpen = false,
  open,
  onOpenChange,
}: UseDisclosureOptions = {}): UseDisclosureResult {
  const panelId = useId();
  const [uncontrolled, setUncontrolled] = useState(defaultOpen);
  const isOpen = open ?? uncontrolled;

  function setOpen(next: boolean) {
    if (open === undefined) {
      setUncontrolled(next);
    }
    onOpenChange?.(next);
  }

  return {
    open: isOpen,
    setOpen,
    buttonProps: {
      type: "button",
      "aria-expanded": isOpen,
      "aria-controls": panelId,
      onClick: () => setOpen(!isOpen),
    },
    panelProps: {
      id: panelId,
      hidden: !isOpen,
    },
  };
}
