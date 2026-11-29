import type { Recipe } from "../types/recipe";

/**
 * Recipes saved in this session. The static JSON only catches up once the
 * Pages deploy finishes, so these take priority until the next page load.
 */
const savedThisSession = new Map<string, Recipe>();

export function rememberSavedRecipe(recipe: Recipe): void {
  savedThisSession.set(recipe.slug, recipe);
}

async function fetchStatic(slug: string): Promise<Recipe | null> {
  const res = await fetch(`${import.meta.env.BASE_URL}recipes/${encodeURIComponent(slug)}.json`);
  // A missing file is a 404 on Pages, but the dev server answers with index.html.
  if (!res.ok || !res.headers.get("content-type")?.includes("json")) return null;
  return res.json();
}

/** Covers recipes added since the last deploy; loaded lazily to keep YAML parsing out of the main bundle. */
async function fetchFromGitHub(slug: string): Promise<Recipe> {
  const [{ github }, { parseRecipe }] = await Promise.all([
    import("./github-instance"),
    import("./markdown"),
  ]);
  const { content } = await github.fetchRecipeFile(slug);
  return parseRecipe(content);
}

export async function loadRecipe(slug: string): Promise<Recipe> {
  const saved = savedThisSession.get(slug);
  if (saved) return saved;
  return (await fetchStatic(slug)) ?? fetchFromGitHub(slug);
}
