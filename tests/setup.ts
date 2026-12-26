import "@testing-library/jest-dom/vitest";
import { cleanup } from "@testing-library/react";
import { afterEach } from "vitest";

afterEach(() => {
  cleanup();
  document.body.removeAttribute("inert");
  document.getElementById("root")?.removeAttribute("inert");
  document.body.style.overflow = "";
});
