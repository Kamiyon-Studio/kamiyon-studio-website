import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { SITE_MOTTO } from "@/lib/seo/constants";
import { HeroBrand } from "./HeroBrand";

vi.mock("@/hooks/useGsapContext", () => ({ useGsapContext: () => {} }));
vi.mock("@/hooks/useReducedMotion", () => ({ useReducedMotion: () => true }));

describe("HeroBrand", () => {
  it("keeps the wordmark, motto and navigation without requesting motion", () => {
    const { container } = render(<HeroBrand />);
    expect(screen.getByRole("heading", { level: 1, name: "KAMIYON STUDIO" })).toBeVisible();
    expect(screen.getByText(SITE_MOTTO)).toBeVisible();
    expect(screen.getByRole("link")).toHaveAttribute("href", "#studio");
    expect(container.querySelector("video")).toBeNull();
  });
});
