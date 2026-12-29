import type { CSSProperties } from "react";
import { useRangeSlider, type UseRangeSliderOptions } from "../hooks/useRangeSlider";

export interface RangeSliderProps extends UseRangeSliderOptions {
  className?: string;
}

/**
 * Styled two-thumb slider. Thumbs cannot cross, and each thumb has its own
 * accessible name.
 */
export function RangeSlider({ className, ...options }: RangeSliderProps) {
  const slider = useRangeSlider(options);
  const orientation = options.orientation ?? "horizontal";
  const disabled = options.disabled ?? false;
  const fillStyle: CSSProperties =
    orientation === "vertical"
      ? {
          bottom: `${slider.minPercent}%`,
          height: `${slider.maxPercent - slider.minPercent}%`,
        }
      : {
          insetInlineStart: `${slider.minPercent}%`,
          width: `${slider.maxPercent - slider.minPercent}%`,
        };
  const minThumbStyle: CSSProperties =
    orientation === "vertical"
      ? { bottom: `${slider.minPercent}%` }
      : { insetInlineStart: `${slider.minPercent}%` };
  const maxThumbStyle: CSSProperties =
    orientation === "vertical"
      ? { bottom: `${slider.maxPercent}%` }
      : { insetInlineStart: `${slider.maxPercent}%` };

  return (
    <div
      ref={slider.rootRef}
      className={["p11y-slider", "p11y-slider--range", disabled ? "p11y-slider--disabled" : "", className]
        .filter(Boolean)
        .join(" ")}
      data-orientation={orientation}
    >
      <div className="p11y-slider__header">
        <span className="p11y-slider__label" {...slider.labelProps} />
        <span className="p11y-slider__value" aria-hidden="true">
          {slider.value[0]} – {slider.value[1]}
        </span>
      </div>
      <div {...slider.groupProps}>
        <div className="p11y-slider__track" {...slider.trackProps}>
          <div className="p11y-slider__fill p11y-slider__fill--range" style={fillStyle} />
          <div className="p11y-slider__thumb" style={minThumbStyle} {...slider.getThumbProps("min")} />
          <div className="p11y-slider__thumb" style={maxThumbStyle} {...slider.getThumbProps("max")} />
        </div>
      </div>
    </div>
  );
}
