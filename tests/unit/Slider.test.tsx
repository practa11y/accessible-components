import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { RangeSlider } from "../../src/components/RangeSlider";
import { Slider } from "../../src/components/Slider";
import { expectNoAxeViolations } from "./axe";

function mockTrackRect(track: HTMLElement, width = 200) {
  track.getBoundingClientRect = () =>
    ({
      x: 0,
      y: 0,
      left: 0,
      top: 0,
      right: width,
      bottom: 44,
      width,
      height: 44,
      toJSON: () => undefined,
    }) as DOMRect;
}

describe("Slider", () => {
  it("exposes slider semantics and supports keyboard steps", async () => {
    const user = userEvent.setup();
    const { container } = render(
      <Slider label="Volume" defaultValue={40} formatValueText={(value) => `${value} percent`} />,
    );

    const thumb = screen.getByRole("slider", { name: "Volume" });
    expect(thumb).toHaveAttribute("aria-valuemin", "0");
    expect(thumb).toHaveAttribute("aria-valuemax", "100");
    expect(thumb).toHaveAttribute("aria-valuenow", "40");
    expect(thumb).toHaveAttribute("aria-valuetext", "40 percent");
    expect(thumb).toHaveAttribute("aria-orientation", "horizontal");

    thumb.focus();
    await user.keyboard("{ArrowRight}");
    expect(thumb).toHaveAttribute("aria-valuenow", "41");
    await user.keyboard("{ArrowLeft}");
    expect(thumb).toHaveAttribute("aria-valuenow", "40");
    await user.keyboard("{PageUp}");
    expect(thumb).toHaveAttribute("aria-valuenow", "50");
    await user.keyboard("{PageDown}");
    expect(thumb).toHaveAttribute("aria-valuenow", "40");
    await user.keyboard("{Home}");
    expect(thumb).toHaveAttribute("aria-valuenow", "0");
    await user.keyboard("{End}");
    expect(thumb).toHaveAttribute("aria-valuenow", "100");
    await expectNoAxeViolations(container);
  });

  it("supports controlled values and a disabled state", async () => {
    const user = userEvent.setup();
    function Harness() {
      const [value, setValue] = useState(10);
      return <Slider label="Brightness" value={value} onValueChange={setValue} />;
    }

    const { rerender, container } = render(<Harness />);
    const thumb = screen.getByRole("slider", { name: "Brightness" });
    thumb.focus();
    await user.keyboard("{ArrowUp}");
    expect(thumb).toHaveAttribute("aria-valuenow", "11");

    rerender(<Slider label="Brightness" defaultValue={11} disabled />);
    const disabled = screen.getByRole("slider", { name: "Brightness" });
    expect(disabled).toHaveAttribute("aria-disabled", "true");
    expect(disabled).toHaveAttribute("tabindex", "-1");
    disabled.focus();
    await user.keyboard("{ArrowRight}");
    expect(disabled).toHaveAttribute("aria-valuenow", "11");
    await expectNoAxeViolations(container);
  });

  it("reverses horizontal arrows in RTL and accepts a track click", async () => {
    const user = userEvent.setup();
    const { container } = render(
      <div dir="rtl">
        <Slider label="Seek" defaultValue={50} />
      </div>,
    );

    const thumb = screen.getByRole("slider", { name: "Seek" });
    thumb.focus();
    await user.keyboard("{ArrowRight}");
    expect(thumb).toHaveAttribute("aria-valuenow", "49");
    await user.keyboard("{ArrowLeft}");
    expect(thumb).toHaveAttribute("aria-valuenow", "50");

    const track = container.querySelector(".p11y-slider__track");
    expect(track).toBeInstanceOf(HTMLElement);
    mockTrackRect(track as HTMLElement);
    fireEvent.pointerDown(track as HTMLElement, { button: 0, clientX: 0, clientY: 10, pointerId: 1 });
    expect(thumb).toHaveAttribute("aria-valuenow", "100");
    await expectNoAxeViolations(container);
  });

  it("supports a vertical slider", async () => {
    const user = userEvent.setup();
    const { container } = render(
      <Slider label="Zoom" defaultValue={20} orientation="vertical" min={0} max={50} />,
    );
    const thumb = screen.getByRole("slider", { name: "Zoom" });
    expect(thumb).toHaveAttribute("aria-orientation", "vertical");
    thumb.focus();
    await user.keyboard("{ArrowUp}");
    expect(thumb).toHaveAttribute("aria-valuenow", "21");
    await user.keyboard("{ArrowDown}");
    expect(thumb).toHaveAttribute("aria-valuenow", "20");
    await expectNoAxeViolations(container);
  });
});

describe("RangeSlider", () => {
  it("keeps named thumbs from crossing and supports keyboard input", async () => {
    const user = userEvent.setup();
    const { container } = render(
      <RangeSlider
        label="Price"
        minLabel="Minimum price"
        maxLabel="Maximum price"
        defaultValue={[20, 80]}
        formatValueText={(value) => `£${value}`}
      />,
    );

    const minThumb = screen.getByRole("slider", { name: "Minimum price" });
    const maxThumb = screen.getByRole("slider", { name: "Maximum price" });
    expect(minThumb).toHaveAttribute("aria-valuenow", "20");
    expect(maxThumb).toHaveAttribute("aria-valuenow", "80");
    expect(minThumb).toHaveAttribute("aria-valuetext", "£20");

    maxThumb.focus();
    await user.keyboard("{ArrowLeft}");
    expect(maxThumb).toHaveAttribute("aria-valuenow", "79");

    minThumb.focus();
    await user.keyboard("{End}");
    expect(minThumb).toHaveAttribute("aria-valuenow", "79");
    expect(maxThumb).toHaveAttribute("aria-valuenow", "79");

    maxThumb.focus();
    await user.keyboard("{Home}");
    expect(maxThumb).toHaveAttribute("aria-valuenow", "79");
    await user.keyboard("{ArrowRight}");
    expect(maxThumb).toHaveAttribute("aria-valuenow", "80");
    await expectNoAxeViolations(container);
  });
});
