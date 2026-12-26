import {
  createContext,
  createElement,
  useCallback,
  useContext,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import type { LivePoliteness } from "./useLiveAnnouncer";

export type ToastPoliteness = LivePoliteness;

export interface ToastInput {
  title: string;
  description?: string;
  politeness?: ToastPoliteness;
  /** Auto-dismiss delay in milliseconds. Set `0` to keep the toast until dismissed. */
  duration?: number;
}

export interface ToastRecord extends Required<Pick<ToastInput, "title" | "politeness" | "duration">> {
  id: string;
  description?: string;
}

export interface UseToastResult {
  toasts: ToastRecord[];
  politeAnnouncement: string;
  assertiveAnnouncement: string;
  toast: (input: ToastInput) => string;
  dismiss: (id: string) => void;
  pause: (id: string) => void;
  resume: (id: string) => void;
}

interface TimerState {
  timeoutId: number;
  remaining: number;
  startedAt: number;
}

const ToastContext = createContext<UseToastResult | null>(null);

let toastCount = 0;

function nextToastId(): string {
  toastCount += 1;
  return `p11y-toast-${toastCount}`;
}

/**
 * Headless toast queue with WCAG 2.2.1 timing controls.
 *
 * Auto-dismiss pauses while a toast is hovered or focused. Pair this hook
 * with pre-mounted live regions so status messages are announced.
 *
 * @see https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html
 * @see https://www.w3.org/WAI/WCAG22/Understanding/timing-adjustable.html
 */
export function useToastState(defaultDuration = 6000): UseToastResult {
  const [toasts, setToasts] = useState<ToastRecord[]>([]);
  const [politeAnnouncement, setPoliteAnnouncement] = useState("");
  const [assertiveAnnouncement, setAssertiveAnnouncement] = useState("");
  const timers = useRef(new Map<string, TimerState>());
  const announceTimer = useRef<number | undefined>(undefined);

  const clearTimer = useCallback((id: string) => {
    const current = timers.current.get(id);
    if (current) {
      window.clearTimeout(current.timeoutId);
      timers.current.delete(id);
    }
  }, []);

  const dismiss = useCallback(
    (id: string) => {
      clearTimer(id);
      setToasts((current) => current.filter((toast) => toast.id !== id));
    },
    [clearTimer],
  );

  const startTimer = useCallback(
    (id: string, duration: number) => {
      if (duration <= 0) {
        return;
      }
      const timeoutId = window.setTimeout(() => dismiss(id), duration);
      timers.current.set(id, { timeoutId, remaining: duration, startedAt: Date.now() });
    },
    [dismiss],
  );

  const announce = useCallback((message: string, politeness: ToastPoliteness) => {
    if (announceTimer.current !== undefined) {
      window.clearTimeout(announceTimer.current);
    }
    if (politeness === "assertive") {
      setAssertiveAnnouncement("");
    } else {
      setPoliteAnnouncement("");
    }
    announceTimer.current = window.setTimeout(() => {
      if (politeness === "assertive") {
        setAssertiveAnnouncement(message);
      } else {
        setPoliteAnnouncement(message);
      }
    }, 50);
  }, []);

  const toast = useCallback(
    (input: ToastInput) => {
      const id = nextToastId();
      const record: ToastRecord = {
        id,
        title: input.title,
        description: input.description,
        politeness: input.politeness ?? "polite",
        duration: input.duration ?? defaultDuration,
      };
      setToasts((current) => [...current, record]);
      const spoken = input.description ? `${input.title}. ${input.description}` : input.title;
      announce(spoken, record.politeness);
      startTimer(id, record.duration);
      return id;
    },
    [announce, defaultDuration, startTimer],
  );

  const pause = useCallback((id: string) => {
    const current = timers.current.get(id);
    if (!current) {
      return;
    }
    window.clearTimeout(current.timeoutId);
    const elapsed = Date.now() - current.startedAt;
    timers.current.set(id, {
      ...current,
      remaining: Math.max(0, current.remaining - elapsed),
    });
  }, []);

  const resume = useCallback(
    (id: string) => {
      const current = timers.current.get(id);
      if (!current) {
        return;
      }
      if (current.remaining <= 0) {
        dismiss(id);
        return;
      }
      const timeoutId = window.setTimeout(() => dismiss(id), current.remaining);
      timers.current.set(id, { timeoutId, remaining: current.remaining, startedAt: Date.now() });
    },
    [dismiss],
  );

  return useMemo(
    () => ({
      toasts,
      politeAnnouncement,
      assertiveAnnouncement,
      toast,
      dismiss,
      pause,
      resume,
    }),
    [assertiveAnnouncement, dismiss, pause, politeAnnouncement, resume, toast, toasts],
  );
}

export function ToastContextProvider({
  value,
  children,
}: {
  value: UseToastResult;
  children: ReactNode;
}) {
  return createElement(ToastContext.Provider, { value }, children);
}

/**
 * Access the toast queue from a descendant of `ToastRegion`.
 */
export function useToast(): UseToastResult {
  const context = useContext(ToastContext);
  if (!context) {
    throw new Error("useToast must be used within <ToastRegion>.");
  }
  return context;
}
