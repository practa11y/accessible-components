/**
 * Shared numeric helpers for slider and range slider values.
 */

export function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

export function getDecimalPlaces(step: number): number {
  const text = String(step);
  const exponent = text.split("e-")[1];
  if (exponent) {
    return Number(exponent);
  }
  const fraction = text.split(".")[1];
  return fraction ? fraction.length : 0;
}

export function snapToStep(value: number, min: number, max: number, step: number): number {
  if (!Number.isFinite(value)) {
    return min;
  }
  const safeStep = step > 0 ? step : 1;
  const snapped = Math.round((value - min) / safeStep) * safeStep + min;
  const rounded = Number(snapped.toFixed(getDecimalPlaces(safeStep)));
  return clamp(rounded, min, max);
}

export function isRtlElement(element: HTMLElement | null): boolean {
  if (!element) {
    return false;
  }
  if (element.closest("[dir='rtl']")) {
    return true;
  }
  return window.getComputedStyle(element).direction === "rtl";
}

export function percentOfRange(value: number, min: number, max: number): number {
  if (max === min) {
    return 0;
  }
  return ((value - min) / (max - min)) * 100;
}

export function valueFromPointer(options: {
  clientX: number;
  clientY: number;
  rect: DOMRect;
  min: number;
  max: number;
  step: number;
  orientation: "horizontal" | "vertical";
  rtl: boolean;
}): number {
  const { clientX, clientY, rect, min, max, step, orientation, rtl } = options;
  let ratio = 0;
  if (orientation === "vertical") {
    const height = rect.height || 1;
    ratio = 1 - (clientY - rect.top) / height;
  } else {
    const width = rect.width || 1;
    const offset = (clientX - rect.left) / width;
    ratio = rtl ? 1 - offset : offset;
  }
  return snapToStep(min + clamp(ratio, 0, 1) * (max - min), min, max, step);
}
