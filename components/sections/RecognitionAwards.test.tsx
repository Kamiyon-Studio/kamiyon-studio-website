import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import type { Award } from "@/lib/cms/types";
import { RecognitionAwards } from "./RecognitionAwards";

function makeAward(overrides: Partial<Award> & Pick<Award, "id">): Award {
  return {
    _type: "award",
    title: "Gameplay Design Award",
    label: "Winner",
    organization: "Montreal Independent Games Festival",
    year: "2026",
    order: 1,
    isPlaceholder: false,
    ...overrides,
  };
}

describe("RecognitionAwards", () => {
  it("renders a laurel badge per award with heading and anchor", () => {
    const { container } = render(
      <RecognitionAwards
        awards={[
          makeAward({ id: "a", title: "Gameplay Design Award" }),
          makeAward({ id: "b", title: "Best Student Game", order: 2 }),
        ]}
      />,
    );

    expect(
      screen.getByRole("heading", { level: 2, name: "Awards" }),
    ).toBeInTheDocument();
    expect(screen.getByText("Recognition")).toBeInTheDocument();
    expect(container.querySelector("#home-recognition")).not.toBeNull();

    const items = within(screen.getByTestId("recognition-grid")).getAllByRole(
      "listitem",
    );
    expect(items).toHaveLength(2);
    expect(screen.getByText("Gameplay Design Award")).toBeInTheDocument();
    expect(screen.getByText("Best Student Game")).toBeInTheDocument();
  });

  it("preserves homePage.awards array order (does not re-sort by document.order)", () => {
    render(
      <RecognitionAwards
        awards={[
          makeAward({ id: "third", title: "Third", order: 3 }),
          makeAward({ id: "first", title: "First", order: 1 }),
          makeAward({ id: "second", title: "Second", order: 2 }),
        ]}
      />,
    );

    const titles = within(screen.getByTestId("recognition-grid"))
      .getAllByRole("listitem")
      .map((item) => item.textContent);

    expect(titles[0]).toContain("Third");
    expect(titles[1]).toContain("First");
    expect(titles[2]).toContain("Second");
  });

  it("renders nothing when there are no awards", () => {
    const { container } = render(<RecognitionAwards awards={[]} />);

    expect(container).toBeEmptyDOMElement();
  });

  it("renders one ordered set of laurels with one focusable region for the loop", () => {
    const awards = Array.from({ length: 7 }, (_, index) =>
      makeAward({ id: String(index), title: `Award ${index}` }),
    );
    render(
      <RecognitionAwards
        awards={awards}
        heading="Awards & recognition"
        eyebrow=""
      />,
    );

    const region = screen.getByRole("region", { name: "Awards & recognition." });
    expect(region).toHaveAttribute("tabindex", "0");
    expect(region.querySelector("button, [tabindex]")).toBeNull();
    expect(screen.getByText("recognition.")).toHaveClass("hand");
    const list = screen.getByTestId("recognition-grid");
    expect(list).toHaveClass("studio-marquee");
    expect(list.style.getPropertyValue("--items")).toBe("7");
    expect(region.querySelectorAll("li")).toHaveLength(7);
    within(list).getAllByRole("listitem").forEach((item, index) => {
      expect(item.style.getPropertyValue("--index")).toBe(String(index));
      expect(item).toHaveTextContent(awards[index].title);
    });
  });

  it("keeps short award lists out of the tab order", () => {
    render(
      <RecognitionAwards awards={["a", "b", "c"].map((id) => makeAward({ id }))} />,
    );
    expect(screen.getByRole("region")).not.toHaveAttribute("tabindex");
  });

  it("marks placeholder slots so they never read as real accolades", () => {
    render(
      <RecognitionAwards
        awards={[
          makeAward({
            id: "slot",
            title: "Award slot",
            isPlaceholder: true,
            year: undefined,
          }),
        ]}
      />,
    );

    expect(screen.getByText("Placeholder")).toBeInTheDocument();
  });

  it("passes CMS placeholderLabel through to LaurelBadge when no year is set", () => {
    render(
      <RecognitionAwards
        awards={[
          makeAward({
            id: "slot",
            title: "Award slot",
            isPlaceholder: true,
            year: undefined,
            placeholderLabel: "TBD",
          }),
        ]}
      />,
    );

    expect(screen.getByText("TBD")).toBeInTheDocument();
    expect(screen.queryByText("Placeholder")).not.toBeInTheDocument();
  });

  it("accepts custom eyebrow, heading, and summary copy", () => {
    render(
      <RecognitionAwards
        awards={[makeAward({ id: "a" })]}
        eyebrow="Accolades"
        heading="Recognition"
        summary="Where our work has been recognised."
      />,
    );

    expect(screen.getByText("Accolades")).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { level: 2, name: "Recognition" }),
    ).toBeInTheDocument();
    expect(
      screen.getByText("Where our work has been recognised."),
    ).toBeInTheDocument();
  });
});
