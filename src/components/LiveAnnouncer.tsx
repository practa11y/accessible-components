import { useLiveAnnouncer, type LivePoliteness } from "../hooks/useLiveAnnouncer";
import { createContext, useContext, useMemo, type ReactNode } from "react";

export interface LiveAnnouncerProps {
  politeMessage?: string;
  assertiveMessage?: string;
  className?: string;
}

/**
 * Pre-mounted polite and assertive live regions. Keep this in the tree for
 * the lifetime of the page so status updates are announced reliably.
 */
export function LiveAnnouncer({
  politeMessage = "",
  assertiveMessage = "",
  className,
}: LiveAnnouncerProps) {
  const announcer = useLiveAnnouncer();

  return (
    <div className={["p11y-live-announcer", className].filter(Boolean).join(" ")}>
      <div className="p11y-visually-hidden" {...announcer.politeRegionProps}>
        {politeMessage}
      </div>
      <div className="p11y-visually-hidden" {...announcer.assertiveRegionProps}>
        {assertiveMessage}
      </div>
    </div>
  );
}

interface LiveAnnouncerContextValue {
  announce: (message: string, politeness?: LivePoliteness) => void;
}

const LiveAnnouncerContext = createContext<LiveAnnouncerContextValue | null>(null);

export function LiveAnnouncerProvider({ children }: { children: ReactNode }) {
  const announcer = useLiveAnnouncer();
  const value = useMemo(() => ({ announce: announcer.announce }), [announcer.announce]);

  return (
    <LiveAnnouncerContext.Provider value={value}>
      {children}
      <LiveAnnouncer
        politeMessage={announcer.politeMessage}
        assertiveMessage={announcer.assertiveMessage}
      />
    </LiveAnnouncerContext.Provider>
  );
}

export function useAnnounce(): LiveAnnouncerContextValue {
  const context = useContext(LiveAnnouncerContext);
  if (!context) {
    throw new Error("useAnnounce must be used within <LiveAnnouncerProvider>.");
  }
  return context;
}
