import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import MarkdownPreview from "./MarkdownPreview";

function renderMd(content: string) {
  return render(
    <MemoryRouter>
      <MarkdownPreview content={content} />
    </MemoryRouter>
  );
}

describe("MarkdownPreview links", () => {
  it("routes links to other recipe files to their recipe page", () => {
    renderMd("Serve over [Ajo Blanco](ajo-blanco.md).");
    expect(screen.getByRole("link", { name: "Ajo Blanco" })).toHaveAttribute("href", "/recipe/ajo-blanco");
  });

  it("leaves external links alone", () => {
    renderMd("[Source](https://example.com/page.md)");
    expect(screen.getByRole("link", { name: "Source" })).toHaveAttribute("href", "https://example.com/page.md");
  });
});
