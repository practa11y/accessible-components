import { useEffect, useMemo, useRef, type FocusEvent, type ReactNode } from "react";
import { LiveAnnouncer } from "./LiveAnnouncer";
import {
  ToastContextProvider,
  useToast,
  useToastState,
  type ToastRecord,
} from "../hooks/useToast";

export interface ToastRegionProps {
  children: ReactNode;
  /** Accessible name for the toast landmark. */
  label?: string;
  className?: string;
  duration?: number;
}

/**
 * Pre-mounted toast host with polite and assertive live regions.
 * Auto-dismiss pauses on hover and keyboard focus (WCAG 2.2.1).
 */
export function ToastRegion({
  children,
  label = "Notifications",
  className,
  duration = 6000,
}: ToastRegionProps) {
  const state = useToastState(duration);
  const regionRef = useRef<HTMLDivElement>(null);
  const restoreFocusRef = useRef<HTMLElement | null>(null);
  const restoreAfterDismissRef = useRef(false);

  useEffect(() => {
    if (!restoreAfterDismissRef.current) {
      return;
    }
    restoreAfterDismissRef.current = false;
    if (state.toasts.length > 0) {
      regionRef.current?.querySelector<HTMLButtonElement>(".p11y-toast__close")?.focus();
      return;
    }
    restoreFocusRef.current?.focus();
    restoreFocusRef.current = null;
  }, [state.toasts]);

  const value = useMemo(() => {
    return {
      ...state,
      toast: (input: Parameters<typeof state.toast>[0]) => {
        if (state.toasts.length === 0 && document.activeElement instanceof HTMLElement) {
          restoreFocusRef.current = document.activeElement;
        }
        return state.toast(input);
      },
      dismiss: (id: string) => {
        const toastElement = regionRef.current?.querySelector(`[data-toast-id="${id}"]`);
        restoreAfterDismissRef.current = toastElement?.contains(document.activeElement) ?? false;
        state.dismiss(id);
      },
    };
  }, [state]);

  return (
    <ToastContextProvider value={value}>
      {children}
      <LiveAnnouncer
        politeMessage={state.politeAnnouncement}
        assertiveMessage={state.assertiveAnnouncement}
      />
      <div
        ref={regionRef}
        className={["p11y-toast-region", className].filter(Boolean).join(" ")}
        role="region"
        aria-label={label}
      >
        {state.toasts.map((toast) => (
          <ToastCard key={toast.id} toast={toast} />
        ))}
      </div>
    </ToastContextProvider>
  );
}

function ToastCard({ toast }: { toast: ToastRecord }) {
  const { dismiss, pause, resume } = useToast();
  const hoverRef = useRef(false);
  const focusRef = useRef(false);

  const maybeResume = () => {
    if (!hoverRef.current && !focusRef.current) {
      resume(toast.id);
    }
  };

  const onBlur = (event: FocusEvent<HTMLDivElement>) => {
    if (event.currentTarget.contains(event.relatedTarget as Node | null)) {
      return;
    }
    focusRef.current = false;
    maybeResume();
  };

  return (
    <div
      data-toast-id={toast.id}
      className={`p11y-toast p11y-toast--${toast.politeness}`}
      onMouseEnter={() => {
        hoverRef.current = true;
        pause(toast.id);
      }}
      onMouseLeave={() => {
        hoverRef.current = false;
        maybeResume();
      }}
      onFocus={() => {
        focusRef.current = true;
        pause(toast.id);
      }}
      onBlur={onBlur}
    >
      <div className="p11y-toast__content">
        <p className="p11y-toast__title">{toast.title}</p>
        {toast.description ? <p className="p11y-toast__description">{toast.description}</p> : null}
      </div>
      <button
        type="button"
        className="p11y-toast__close"
        aria-label={`Dismiss ${toast.title}`}
        onClick={() => dismiss(toast.id)}
      >
        <span aria-hidden="true">×</span>
      </button>
    </div>
  );
}

export type { ToastInput, ToastRecord, ToastPoliteness } from "../hooks/useToast";
