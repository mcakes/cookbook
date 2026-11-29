import { describe, it, expect, vi, beforeEach } from "vitest";
import { loadRecipe, rememberSavedRecipe } from "./recipe-store";
import type { Recipe } from "../types/recipe";

const recipe = (slug: string, title: string): Recipe => ({
  title, slug, tags: [], ingredients: [], cook_log: [],
  created: "2026-01-01", updated: "2026-01-01", body: "",
});

const json = (body: unknown) =>
  new Response(JSON.stringify(body), { headers: { "content-type": "application/json" } });

describe("loadRecipe", () => {
  beforeEach(() => vi.restoreAllMocks());

  it("reads the static JSON without touching the GitHub API", async () => {
    const fetchSpy = vi.spyOn(globalThis, "fetch").mockResolvedValue(json(recipe("soup", "Soup")));
    expect((await loadRecipe("soup")).title).toBe("Soup");
    expect(fetchSpy).toHaveBeenCalledTimes(1);
    expect(String(fetchSpy.mock.calls[0][0])).toMatch(/recipes\/soup\.json$/);
  });

  it("falls back to the GitHub API when the recipe is not deployed yet", async () => {
    const md = "---\ntitle: Fresh\nslug: fresh\n---\n\nBody\n";
    const fetchSpy = vi.spyOn(globalThis, "fetch").mockImplementation(async (url) =>
      String(url).includes("api.github.com")
        ? json({ content: btoa(md), sha: "abc" })
        : new Response("<html>", { status: 404, headers: { "content-type": "text/html" } })
    );
    expect((await loadRecipe("fresh")).title).toBe("Fresh");
    const apiCall = fetchSpy.mock.calls.find(([u]) => String(u).includes("api.github.com"))!;
    expect((apiCall[1]?.headers as Record<string, string>).Authorization).toBeUndefined();
  });

  it("prefers a recipe saved in this session over stale static data", async () => {
    const fetchSpy = vi.spyOn(globalThis, "fetch").mockResolvedValue(json(recipe("stew", "Old")));
    rememberSavedRecipe(recipe("stew", "New"));
    expect((await loadRecipe("stew")).title).toBe("New");
    expect(fetchSpy).not.toHaveBeenCalled();
  });
});
