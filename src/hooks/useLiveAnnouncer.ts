import { useCallback, useRef, useState, type HTMLAttributes } from "react";

export type LivePoliteness = "polite" | "assertive";

export interface UseLiveAnnouncerResult {
  politeMessage: string;
  assertiveMessage: string;
  announce: (message: string, politeness?: LivePoliteness) => void;
  politeRegionProps: HTMLAttributes<HTMLDivElement> & {
    role: "status";
    "aria-live": "polite";
    "aria-atomic": true;
  };
  assertiveRegionProps: HTMLAttributes<HTMLDivElement> & {
    role: "alert";
    "aria-live": "assertive";
    "aria-atomic": true;
  };
}

/**
 * Headless live-region controller for WCAG 2.2 4.1.3 Status Messages.
 *
 * Mount the polite and assertive regions on first paint, then update their
 * text. Screen readers often miss live regions that are inserted at the
 * same time as the message.
 *
 * Pitfall: do not move keyboard focus to announce a status. Status messages
 * must be programmatically determinable without receiving focus.
 *
 * @see https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html
 */
export function useLiveAnnouncer(): UseLiveAnnouncerResult {
  const [politeMessage, setPoliteMessage] = useState("");
  const [assertiveMessage, setAssertiveMessage] = useState("");
  const politeTimer = useRef<number | undefined>(undefined);
  const assertiveTimer = useRef<number | undefined>(undefined);

  const announce = useCallback((message: string, politeness: LivePoliteness = "polite") => {
    const setMessage = politeness === "assertive" ? setAssertiveMessage : setPoliteMessage;
    const timerRef = politeness === "assertive" ? assertiveTimer : politeTimer;

    setMessage("");
    if (timerRef.current !== undefined) {
      window.clearTimeout(timerRef.current);
    }
    timerRef.current = window.setTimeout(() => {
      setMessage(message);
    }, 50);
  }, []);

  return {
    politeMessage,
    assertiveMessage,
    announce,
    politeRegionProps: {
      role: "status",
      "aria-live": "polite",
      "aria-atomic": true,
    },
    assertiveRegionProps: {
      role: "alert",
      "aria-live": "assertive",
      "aria-atomic": true,
    },
  };
}
