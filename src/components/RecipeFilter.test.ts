import { describe, it, expect } from "vitest";
import { sortRecipes } from "./RecipeFilter";
import type { RecipeFrontmatter } from "../types/recipe";

const recipe = (slug: string, over: Partial<RecipeFrontmatter>): RecipeFrontmatter => ({
  title: slug, slug, tags: [], ingredients: [], cook_log: [],
  created: "2026-01-01", updated: "2026-01-01", ...over,
});

describe("sortRecipes", () => {
  it("orders 'recent' by the latest cook log entry, wherever it sits in the log", () => {
    const a = recipe("a", { cook_log: [{ date: "2026-02-01", notes: "" }, { date: "2026-09-01", notes: "" }] });
    const b = recipe("b", { cook_log: [{ date: "2026-06-01", notes: "" }] });
    const c = recipe("c", { updated: "2026-07-01" });
    expect(sortRecipes([b, c, a], "recent").map((r) => r.slug)).toEqual(["a", "c", "b"]);
  });

  it("sorts 'newest' without crashing when a recipe has no created date", () => {
    const old = recipe("old", { created: "" });
    const fresh = recipe("fresh", { created: "2026-05-01" });
    expect(sortRecipes([old, fresh], "newest").map((r) => r.slug)).toEqual(["fresh", "old"]);
  });
});
