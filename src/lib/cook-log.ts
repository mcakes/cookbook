import type { Recipe } from "../types/recipe";
import { localToday } from "./dates";
import { rememberSavedRecipe } from "./recipe-store";

/**
 * Append a cook log entry and commit it. Re-reads the file from GitHub first so
 * the entry lands on the latest version rather than the deployed copy.
 */
export async function logCook(
  slug: string,
  notes: string,
  token: string,
  date = localToday()
): Promise<Recipe> {
  // Loaded on demand: YAML tooling stays out of the main bundle.
  const [{ github }, { parseRecipe, serializeRecipe }] = await Promise.all([
    import("./github-instance"),
    import("./markdown"),
  ]);
  const { content, sha } = await github.fetchRecipeFile(slug, token);
  const current = parseRecipe(content);
  const updated: Recipe = {
    ...current,
    cook_log: [...current.cook_log, { date, notes: notes.trim() }],
    updated: date,
  };
  await github.saveRecipeFile(slug, serializeRecipe(updated), token, sha);
  rememberSavedRecipe(updated);
  return updated;
}
