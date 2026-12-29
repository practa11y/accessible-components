import {
  useCallback,
  useId,
  useRef,
  useState,
  type HTMLAttributes,
  type KeyboardEvent,
  type PointerEvent,
  type RefAttributes,
  type RefObject,
} from "react";
import { isRtlElement, percentOfRange, snapToStep, valueFromPointer } from "../utils/slider";

export type RangeSliderOrientation = "horizontal" | "vertical";
export type RangeSliderThumb = "min" | "max";
export type RangeSliderValue = [number, number];

export interface UseRangeSliderOptions {
  /** Visible group label. */
  label: string;
  /** Accessible name for the lower thumb, for example "Minimum price". */
  minLabel: string;
  /** Accessible name for the upper thumb, for example "Maximum price". */
  maxLabel: string;
  defaultValue?: RangeSliderValue;
  value?: RangeSliderValue;
  onValueChange?: (value: RangeSliderValue) => void;
  min?: number;
  max?: number;
  step?: number;
  largeStep?: number;
  disabled?: boolean;
  orientation?: RangeSliderOrientation;
  formatValueText?: (value: number, thumb: RangeSliderThumb) => string;
  /**
   * Minimum gap between thumbs, in steps. `0` lets the thumbs meet.
   * Thumbs never cross.
   */
  minStepsBetweenThumbs?: number;
}

export interface UseRangeSliderResult {
  value: RangeSliderValue;
  setValue: (value: RangeSliderValue) => void;
  minPercent: number;
  maxPercent: number;
  rootRef: RefObject<HTMLDivElement | null>;
  groupProps: HTMLAttributes<HTMLDivElement> & {
    role: "group";
    "aria-labelledby": string;
  };
  labelProps: HTMLAttributes<HTMLSpanElement> & { id: string };
  trackProps: HTMLAttributes<HTMLDivElement> & RefAttributes<HTMLDivElement>;
  getThumbProps: (thumb: RangeSliderThumb) => HTMLAttributes<HTMLDivElement> & {
    role: "slider";
    id: string;
    tabIndex: number;
    "aria-label": string;
    "aria-valuemin": number;
    "aria-valuemax": number;
    "aria-valuenow": number;
    "aria-valuetext"?: string;
    "aria-orientation": RangeSliderOrientation;
    "aria-disabled"?: true;
  };
}

function normalizeRange(
  next: RangeSliderValue,
  min: number,
  max: number,
  step: number,
  gap: number,
): RangeSliderValue {
  let low = snapToStep(next[0], min, max, step);
  let high = snapToStep(next[1], min, max, step);
  if (low > high) {
    [low, high] = [high, low];
  }
  if (high - low < gap) {
    high = snapToStep(low + gap, min, max, step);
    if (high - low < gap) {
      low = snapToStep(high - gap, min, max, step);
    }
  }
  return [low, high];
}

/**
 * Headless two-thumb slider. Each thumb is a `role="slider"` with its own
 * accessible name. Thumbs cannot cross.
 *
 * Pitfall: do not give both thumbs the same name. Screen reader users need
 * to know which end of the range they are adjusting.
 *
 * @see https://www.w3.org/WAI/ARIA/apg/patterns/slider-multithumb/
 */
export function useRangeSlider({
  label,
  minLabel,
  maxLabel,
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
  minStepsBetweenThumbs = 0,
}: UseRangeSliderOptions): UseRangeSliderResult {
  const generatedId = useId();
  const labelId = `${generatedId}-label`;
  const minId = `${generatedId}-min`;
  const maxId = `${generatedId}-max`;
  const rootRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const dragging = useRef<RangeSliderThumb | null>(null);
  const gap = Math.max(0, minStepsBetweenThumbs) * step;
  const [uncontrolled, setUncontrolled] = useState<RangeSliderValue>(() =>
    normalizeRange(defaultValue ?? [min, max], min, max, step, gap),
  );
  const current = normalizeRange(value ?? uncontrolled, min, max, step, gap);
  const pageStep = largeStep ?? step * 10;

  const setValue = useCallback(
    (next: RangeSliderValue) => {
      if (disabled) {
        return;
      }
      const normalized = normalizeRange(next, min, max, step, gap);
      if (value === undefined) {
        setUncontrolled(normalized);
      }
      onValueChange?.(normalized);
    },
    [disabled, gap, max, min, onValueChange, step, value],
  );

  const setThumb = useCallback(
    (thumb: RangeSliderThumb, nextValue: number) => {
      if (thumb === "min") {
        const ceiling = current[1] - gap;
        setValue([Math.min(nextValue, ceiling), current[1]]);
        return;
      }
      const floor = current[0] + gap;
      setValue([current[0], Math.max(nextValue, floor)]);
    },
    [current, gap, setValue],
  );

  const pointerValue = useCallback(
    (clientX: number, clientY: number) => {
      const track = trackRef.current;
      if (!track) {
        return min;
      }
      return valueFromPointer({
        clientX,
        clientY,
        rect: track.getBoundingClientRect(),
        min,
        max,
        step,
        orientation,
        rtl: orientation === "horizontal" && isRtlElement(track),
      });
    },
    [max, min, orientation, step],
  );

  const nearestThumb = useCallback(
    (nextValue: number): RangeSliderThumb => {
      const distanceToMin = Math.abs(nextValue - current[0]);
      const distanceToMax = Math.abs(nextValue - current[1]);
      if (distanceToMin < distanceToMax) {
        return "min";
      }
      if (distanceToMax < distanceToMin) {
        return "max";
      }
      return nextValue < current[0] ? "min" : "max";
    },
    [current],
  );

  const onThumbKeyDown = useCallback(
    (thumb: RangeSliderThumb, event: KeyboardEvent<HTMLDivElement>) => {
      if (disabled) {
        return;
      }
      const rtl = orientation === "horizontal" && isRtlElement(event.currentTarget);
      const increaseHorizontal = rtl ? "ArrowLeft" : "ArrowRight";
      const decreaseHorizontal = rtl ? "ArrowRight" : "ArrowLeft";
      const currentValue = thumb === "min" ? current[0] : current[1];
      let next: number | undefined;

      if (event.key === increaseHorizontal || event.key === "ArrowUp") {
        next = currentValue + step;
      } else if (event.key === decreaseHorizontal || event.key === "ArrowDown") {
        next = currentValue - step;
      } else if (event.key === "PageUp") {
        next = currentValue + pageStep;
      } else if (event.key === "PageDown") {
        next = currentValue - pageStep;
      } else if (event.key === "Home") {
        next = thumb === "min" ? min : current[0] + gap;
      } else if (event.key === "End") {
        next = thumb === "max" ? max : current[1] - gap;
      }

      if (next === undefined) {
        return;
      }
      event.preventDefault();
      setThumb(thumb, next);
    },
    [current, disabled, gap, max, min, orientation, pageStep, setThumb, step],
  );

  const onTrackPointerDown = useCallback(
    (event: PointerEvent<HTMLDivElement>) => {
      if (disabled || event.button !== 0) {
        return;
      }
      event.preventDefault();
      const target = event.target as HTMLElement;
      const thumbNode = target.closest<HTMLElement>("[data-thumb]");
      const nextValue = pointerValue(event.clientX, event.clientY);
      const thumb =
        thumbNode?.dataset.thumb === "min" || thumbNode?.dataset.thumb === "max"
          ? thumbNode.dataset.thumb
          : nearestThumb(nextValue);
      dragging.current = thumb;
      if (typeof event.currentTarget.setPointerCapture === "function") {
        event.currentTarget.setPointerCapture(event.pointerId);
      }
      document.getElementById(thumb === "min" ? minId : maxId)?.focus();
      setThumb(thumb, nextValue);
    },
    [disabled, maxId, minId, nearestThumb, pointerValue, setThumb],
  );

  const onTrackPointerMove = useCallback(
    (event: PointerEvent<HTMLDivElement>) => {
      if (!dragging.current) {
        return;
      }
      setThumb(dragging.current, pointerValue(event.clientX, event.clientY));
    },
    [pointerValue, setThumb],
  );

  const endDrag = useCallback((event: PointerEvent<HTMLDivElement>) => {
    dragging.current = null;
    if (
      typeof event.currentTarget.hasPointerCapture === "function" &&
      event.currentTarget.hasPointerCapture(event.pointerId)
    ) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
  }, []);

  const getThumbProps = useCallback(
    (thumb: RangeSliderThumb) => {
      const thumbValue = thumb === "min" ? current[0] : current[1];
      const valueMin = thumb === "min" ? min : current[0] + gap;
      const valueMax = thumb === "max" ? max : current[1] - gap;
      return {
        role: "slider" as const,
        id: thumb === "min" ? minId : maxId,
        tabIndex: disabled ? -1 : 0,
        "aria-label": thumb === "min" ? minLabel : maxLabel,
        "aria-valuemin": valueMin,
        "aria-valuemax": valueMax,
        "aria-valuenow": thumbValue,
        "aria-valuetext": formatValueText?.(thumbValue, thumb),
        "aria-orientation": orientation,
        "aria-disabled": disabled ? (true as const) : undefined,
        "data-thumb": thumb,
        onKeyDown: (event: KeyboardEvent<HTMLDivElement>) => onThumbKeyDown(thumb, event),
      };
    },
    [
      current,
      disabled,
      formatValueText,
      gap,
      max,
      maxId,
      maxLabel,
      min,
      minId,
      minLabel,
      onThumbKeyDown,
      orientation,
    ],
  );

  return {
    value: current,
    setValue,
    minPercent: percentOfRange(current[0], min, max),
    maxPercent: percentOfRange(current[1], min, max),
    rootRef,
    groupProps: {
      role: "group",
      "aria-labelledby": labelId,
    },
    labelProps: {
      id: labelId,
      children: label,
    },
    trackProps: {
      ref: trackRef,
      onPointerDown: onTrackPointerDown,
      onPointerMove: onTrackPointerMove,
      onPointerUp: endDrag,
      onPointerCancel: endDrag,
    },
    getThumbProps,
  };
}
