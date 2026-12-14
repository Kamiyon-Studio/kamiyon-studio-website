import { fireEvent, render, screen } from "@testing-library/react";
import { expect, it } from "vitest";
import { GameplayPreview } from "./GameplayPreview";

it("lets the visitor choose a VOCABU activity and updates the alternative text", () => {
  render(<GameplayPreview frames={[
    { src: "/word.jpg", label: "Word puzzle", alt: "Complete an animal name" },
    { src: "/sort.jpg", label: "Animal sorting", alt: "Group animals by diet" },
  ]} />);
  const puzzle = screen.getByRole("button", { name: "Word puzzle" });
  const sorting = screen.getByRole("button", { name: "Animal sorting" });
  expect(puzzle).toHaveAttribute("aria-pressed", "true");
  fireEvent.click(sorting);
  expect(sorting).toHaveAttribute("aria-pressed", "true");
  expect(puzzle).toHaveAttribute("aria-pressed", "false");
  expect(screen.getByRole("img")).toHaveAccessibleName("Group animals by diet");
  fireEvent.click(puzzle);
  expect(screen.getByRole("img")).toHaveAccessibleName("Complete an animal name");
});
