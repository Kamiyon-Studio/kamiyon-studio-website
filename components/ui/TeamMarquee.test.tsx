import { act, fireEvent, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";

import { useReducedMotion } from "@/hooks/useReducedMotion";
import { TeamMarquee } from "./TeamMarquee";

vi.mock("@/hooks/useReducedMotion", () => ({ useReducedMotion: vi.fn(() => false) }));

// Emit the same events as Embla without relying on jsdom to measure slide widths.
const carousel = vi.hoisted(() => {
  const listeners = new Map<string, () => void>();
  return {
    on(event: string, listener: () => void) {
      listeners.set(event, listener);
      return this;
    },
    off(event: string) {
      listeners.delete(event);
      return this;
    },
    emit(event: string) { listeners.get(event)?.(); },
    rootNode: () => document.body,
    slideNodes: () => document.querySelectorAll(".team-card"),
    scrollSnapList: vi.fn(() => [0, 1]),
    selectedScrollSnap: () => 0,
    scrollNext: vi.fn(),
    scrollPrev: vi.fn(),
    scrollTo: vi.fn(),
  };
});

vi.mock("embla-carousel-react", () => ({ default: () => [null, carousel] }));

const items = [
  { id: "1", title: "Alex", meta: "Artist", imageSrc: "/alex.webp" },
  { id: "2", title: "Rin", meta: "Developer", imageSrc: "/rin.webp", description: "Makes games.", href: "https://example.org/rin" },
];

function advance(ms: number) {
  act(() => { vi.advanceTimersByTime(ms); });
}

function renderCarousel() {
  vi.useFakeTimers();
  render(<TeamMarquee items={items} />);
  act(() => { vi.advanceTimersToNextFrame(); });
  return screen.getByRole("group", { name: "Team portraits" });
}

afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
  vi.resetAllMocks();
});

describe("TeamMarquee", () => {
  it("renders one profile button per member without duplicate tab stops", () => {
    const strip = renderCarousel();
    expect(strip.querySelectorAll("button[aria-haspopup='dialog']")).toHaveLength(items.length);
    expect(within(strip).getByRole("button", { name: "Alex Artist" })).toHaveAttribute("aria-haspopup", "dialog");
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("holds for two full seconds after settling before advancing one person", () => {
    renderCarousel();
    advance(1999);
    expect(carousel.scrollNext).not.toHaveBeenCalled();
    advance(1);
    expect(carousel.scrollNext).toHaveBeenCalledTimes(1);
    act(() => carousel.emit("scroll"));
    advance(3000);
    expect(carousel.scrollNext).toHaveBeenCalledTimes(1);
    act(() => carousel.emit("settle"));
    advance(1999);
    expect(carousel.scrollNext).toHaveBeenCalledTimes(1);
    advance(1);
    expect(carousel.scrollNext).toHaveBeenCalledTimes(2);
  });

  it("waits for all hover, focus and touch interactions to end", () => {
    const strip = renderCarousel();
    advance(1500);
    fireEvent.pointerEnter(strip, { pointerType: "mouse" });
    advance(3000);
    const portrait = screen.getByRole("button", { name: "Alex Artist" });
    act(() => portrait.focus());
    fireEvent.pointerLeave(strip);
    advance(3000);
    fireEvent.touchStart(strip);
    act(() => portrait.blur());
    advance(3000);
    fireEvent.touchCancel(strip);
    advance(1999);
    expect(carousel.scrollNext).not.toHaveBeenCalled();
    advance(1);
    expect(carousel.scrollNext).toHaveBeenCalledTimes(1);
  });

  it("keeps both directions manual and instant with reduced motion", () => {
    vi.mocked(useReducedMotion).mockReturnValue(true);
    renderCarousel();
    advance(6000);
    expect(carousel.scrollNext).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole("button", { name: "Next team member" }));
    fireEvent.click(screen.getByRole("button", { name: "Previous team member" }));
    expect(carousel.scrollNext).toHaveBeenCalledWith(true);
    expect(carousel.scrollPrev).toHaveBeenCalledWith(true);
    const first = screen.getByRole("button", { name: "Alex Artist" });
    fireEvent.keyDown(first, { key: "ArrowRight" });
    expect(screen.getByRole("button", { name: "Rin Developer" })).toHaveFocus();
  });

  it("advances one slot when the next focused portrait is beyond the right edge", () => {
    render(<TeamMarquee items={[...items, { id: "3", title: "Kai", imageSrc: "/kai.webp" }]} />);
    const portrait = screen.getByRole("button", { name: "Kai" });
    vi.spyOn(document.body, "getBoundingClientRect").mockReturnValue(new DOMRect(0, 0, 400, 320));
    vi.spyOn(portrait, "getBoundingClientRect").mockReturnValue(new DOMRect(400, 0, 200, 320));
    act(() => portrait.focus());
    expect(carousel.scrollNext).toHaveBeenCalledWith(true);
    expect(carousel.scrollTo).not.toHaveBeenCalled();
  });

  it("omits controls and timers when the whole roster fits", () => {
    carousel.scrollSnapList.mockReturnValue([0]);
    const strip = renderCarousel();
    advance(6000);
    expect(within(strip).getAllByRole("button")).toHaveLength(items.length);
    expect(carousel.scrollNext).not.toHaveBeenCalled();
  });

  it("keeps the row still while focus is inside a bio", () => {
    renderCarousel();
    const dialog = document.querySelector("dialog")!;
    dialog.showModal = () => {
      dialog.open = true;
      dialog.querySelector("button")!.focus();
    };
    fireEvent.click(screen.getByRole("button", { name: "Alex Artist" }));
    expect(screen.getByRole("button", { name: "Close profile" })).toHaveFocus();
    advance(6000);
    expect(carousel.scrollNext).not.toHaveBeenCalled();
  });

  it("opens the selected member's details and profile link", async () => {
    const user = userEvent.setup();
    const { container } = render(<TeamMarquee items={items} />);
    const dialog = container.querySelector("dialog")!;
    // jsdom does not implement the native dialog top layer.
    dialog.showModal = () => { dialog.open = true; };
    dialog.close = () => { dialog.open = false; dialog.dispatchEvent(new Event("close")); };
    await user.click(screen.getByRole("button", { name: "Rin Developer" }));
    expect(screen.getByRole("dialog", { name: "Rin" })).toBe(dialog);
    expect(within(dialog).getByText("Makes games.")).toBeVisible();
    expect(within(dialog).getByRole("link")).toHaveAttribute("href", items[1]!.href);
    await user.click(within(dialog).getByRole("button", { name: "Close profile" }));
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("omits the marquee entirely if the roster is empty", () => {
    const { container } = render(<TeamMarquee items={[]} />);
    expect(container).toBeEmptyDOMElement();
  });
});
