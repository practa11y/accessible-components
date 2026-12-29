import type { CSSProperties } from "react";
import { useSlider, type UseSliderOptions } from "../hooks/useSlider";

export interface SliderProps extends UseSliderOptions {
  className?: string;
  /** Optional form field name. Submits the current value with a hidden input. */
  name?: string;
}

/**
 * Styled single-thumb slider with keyboard support, track click, and drag.
 * The thumb is at least 44×44 CSS pixels and exposes `role="slider"`.
 */
export function Slider({ className, name, ...options }: SliderProps) {
  const slider = useSlider(options);
  const orientation = options.orientation ?? "horizontal";
  const disabled = options.disabled ?? false;
  const fillStyle: CSSProperties =
    orientation === "vertical"
      ? { height: `${slider.percent}%` }
      : { width: `${slider.percent}%` };
  const thumbStyle: CSSProperties =
    orientation === "vertical"
      ? { bottom: `${slider.percent}%` }
      : { insetInlineStart: `${slider.percent}%` };

  return (
    <div
      ref={slider.rootRef}
      className={["p11y-slider", disabled ? "p11y-slider--disabled" : "", className]
        .filter(Boolean)
        .join(" ")}
      data-orientation={orientation}
    >
      <div className="p11y-slider__header">
        <label className="p11y-slider__label" {...slider.labelProps} />
        <span className="p11y-slider__value" aria-hidden="true">
          {slider.valueText ?? slider.value}
        </span>
      </div>
      <div className="p11y-slider__track" {...slider.trackProps}>
        <div className="p11y-slider__fill" style={fillStyle} />
        <div className="p11y-slider__thumb" style={thumbStyle} {...slider.thumbProps} />
      </div>
      {name ? <input type="hidden" name={name} value={slider.value} disabled={disabled} /> : null}
    </div>
  );
}
