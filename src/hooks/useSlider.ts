import {
  useCallback,
  useId,
  useRef,
  useState,
  type HTMLAttributes,
  type KeyboardEvent,
  type LabelHTMLAttributes,
  type PointerEvent,
  type RefAttributes,
  type RefObject,
} from "react";
import { isRtlElement, percentOfRange, snapToStep, valueFromPointer } from "../utils/slider";

export type SliderOrientation = "horizontal" | "vertical";

export interface UseSliderOptions {
  /** Visible label text used as the slider's accessible name. */
  label: string;
  defaultValue?: number;
  value?: number;
  onValueChange?: (value: number) => void;
  min?: number;
  max?: number;
  step?: number;
  /** Larger increment used by Page Up and Page Down. Defaults to `step * 10`. */
  largeStep?: number;
  disabled?: boolean;
  orientation?: SliderOrientation;
  /** Optional formatter exposed as `aria-valuetext`. */
  formatValueText?: (value: number) => string;
  id?: string;
}

export interface UseSliderResult {
  value: number;
  setValue: (value: number) => void;
  percent: number;
  valueText: string | undefined;
  rootRef: RefObject<HTMLDivElement | null>;
  labelProps: LabelHTMLAttributes<HTMLLabelElement> & { id: string; htmlFor: string };
  trackProps: HTMLAttributes<HTMLDivElement> & RefAttributes<HTMLDivElement>;
  thumbProps: HTMLAttributes<HTMLDivElement> & {
    role: "slider";
    id: string;
    tabIndex: number;
    "aria-labelledby": string;
    "aria-valuemin": number;
    "aria-valuemax": number;
    "aria-valuenow": number;
    "aria-valuetext"?: string;
    "aria-orientation": SliderOrientation;
    "aria-disabled"?: true;
  };
}

/**
 * Headless WAI-ARIA slider with keyboard, pointer, and RTL support.
 *
 * Pitfall: keep a visible label associated with the thumb. Do not rely on
 * colour alone to show the current value — expose `aria-valuenow` and,
 * when the number is not meaningful on its own, `aria-valuetext`.
 *
 * @see https://www.w3.org/WAI/ARIA/apg/patterns/slider/
 */
export function useSlider({
  label,
  defaultValue,
  value,
  onValueChange,
  min = 0,
  max = 100,
  step = 1,
  largeStep,
  disabled = false,
  orientation = "horizontal",
  formatValueText,
  id,
}: UseSliderOptions): UseSliderResult {
  const generatedId = useId();
  const thumbId = id ?? `${generatedId}-thumb`;
  const labelId = `${generatedId}-label`;
  const rootRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const dragging = useRef(false);
  const [uncontrolled, setUncontrolled] = useState(() =>
    snapToStep(defaultValue ?? min, min, max, step),
  );
  const current = snapToStep(value ?? uncontrolled, min, max, step);
  const pageStep = largeStep ?? step * 10;
  const valueText = formatValueText?.(current);

  const setValue = useCallback(
    (next: number) => {
      if (disabled) {
        return;
      }
      const snapped = snapToStep(next, min, max, step);
      if (value === undefined) {
        setUncontrolled(snapped);
      }
      onValueChange?.(snapped);
    },
    [disabled, max, min, onValueChange, step, value],
  );

  const updateFromPointer = useCallback(
    (clientX: number, clientY: number) => {
      const track = trackRef.current;
      if (!track || disabled) {
        return;
      }
      setValue(
        valueFromPointer({
          clientX,
          clientY,
          rect: track.getBoundingClientRect(),
          min,
          max,
          step,
          orientation,
          rtl: orientation === "horizontal" && isRtlElement(track),
        }),
      );
    },
    [disabled, max, min, orientation, setValue, step],
  );

  const onThumbKeyDown = useCallback(
    (event: KeyboardEvent<HTMLDivElement>) => {
      if (disabled) {
        return;
      }
      const rtl = orientation === "horizontal" && isRtlElement(event.currentTarget);
      const increaseHorizontal = rtl ? "ArrowLeft" : "ArrowRight";
      const decreaseHorizontal = rtl ? "ArrowRight" : "ArrowLeft";
      let next: number | undefined;

      if (event.key === increaseHorizontal || event.key === "ArrowUp") {
        next = current + step;
      } else if (event.key === decreaseHorizontal || event.key === "ArrowDown") {
        next = current - step;
      } else if (event.key === "PageUp") {
        next = current + pageStep;
      } else if (event.key === "PageDown") {
        next = current - pageStep;
      } else if (event.key === "Home") {
        next = min;
      } else if (event.key === "End") {
        next = max;
      }

      if (next === undefined) {
        return;
      }
      event.preventDefault();
      setValue(next);
    },
    [current, disabled, max, min, orientation, pageStep, setValue, step],
  );

  const onTrackPointerDown = useCallback(
    (event: PointerEvent<HTMLDivElement>) => {
      if (disabled || event.button !== 0) {
        return;
      }
      event.preventDefault();
      dragging.current = true;
      if (typeof event.currentTarget.setPointerCapture === "function") {
        event.currentTarget.setPointerCapture(event.pointerId);
      }
      document.getElementById(thumbId)?.focus();
      updateFromPointer(event.clientX, event.clientY);
    },
    [disabled, thumbId, updateFromPointer],
  );

  const onTrackPointerMove = useCallback(
    (event: PointerEvent<HTMLDivElement>) => {
      if (!dragging.current) {
        return;
      }
      updateFromPointer(event.clientX, event.clientY);
    },
    [updateFromPointer],
  );

  const endDrag = useCallback((event: PointerEvent<HTMLDivElement>) => {
    dragging.current = false;
    if (
      typeof event.currentTarget.hasPointerCapture === "function" &&
      event.currentTarget.hasPointerCapture(event.pointerId)
    ) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
  }, []);

  return {
    value: current,
    setValue,
    percent: percentOfRange(current, min, max),
    valueText,
    rootRef,
    labelProps: {
      id: labelId,
      htmlFor: thumbId,
      children: label,
    },
    trackProps: {
      ref: trackRef,
      onPointerDown: onTrackPointerDown,
      onPointerMove: onTrackPointerMove,
      onPointerUp: endDrag,
      onPointerCancel: endDrag,
    },
    thumbProps: {
      role: "slider",
      id: thumbId,
      tabIndex: disabled ? -1 : 0,
      "aria-labelledby": labelId,
      "aria-valuemin": min,
      "aria-valuemax": max,
      "aria-valuenow": current,
      "aria-valuetext": valueText,
      "aria-orientation": orientation,
      "aria-disabled": disabled ? true : undefined,
      onKeyDown: onThumbKeyDown,
    },
  };
}
