import { act, fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { HeroBrand } from "./HeroBrand";

describe("HeroBrand", () => {
  it("offers the game catalog and services from the garden", () => {
    const { container } = render(<HeroBrand />);
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("Games with heart.");
    expect(screen.getByRole("link", { name: "Explore games" })).toHaveAttribute("href", "/games");
    expect(screen.getByRole("link", { name: "Our services" })).toHaveAttribute("href", "/services");
    expect(screen.getByRole("img", { name: /Kami-chan/ })).toBeVisible();
    expect(container.querySelector("video")).toBeNull();
  });

  it("renews Kami-chan’s greeting on every tap and clears it after two seconds", () => {
    vi.useFakeTimers();
    try {
      render(<HeroBrand />);
      const kami = screen.getByRole("button", { name: "Say hi to Kami-chan" });
      const reply = screen.getByRole("status");
      fireEvent.click(kami);
      expect(reply).toHaveTextContent("Let’s play!");
      act(() => vi.advanceTimersByTime(1000));
      fireEvent.click(kami);
      act(() => vi.advanceTimersByTime(1000));
      expect(reply).toHaveTextContent("Hi there!");
      act(() => vi.advanceTimersByTime(1000));
      expect(reply).toBeEmptyDOMElement();
    } finally {
      vi.useRealTimers();
    }
  });
});
